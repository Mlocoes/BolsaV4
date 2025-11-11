import asyncio
from celery import Celery
from ..core.config import settings
from .finnhub import get_candles
from ..core.db import engine
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker
from sqlalchemy import select
from ..models.asset import Asset
from ..models.quote import Quote
from datetime import datetime, timezone
import pandas as pd


celery_app = Celery(__name__, broker=settings.redis_url, backend=settings.redis_url)


@celery_app.task
def import_candles_task(symbol: str, fro: int, to: int):
    async def run():
        data = await get_candles(symbol, resolution="D", fro=fro, to=to)
        session_factory = async_sessionmaker(engine, expire_on_commit=False, class_=AsyncSession)
        async with session_factory() as session:
            res = await session.execute(select(Asset).where(Asset.symbol == symbol))
            asset = res.scalar_one_or_none()
            if not asset:
                asset = Asset(symbol=symbol, name=symbol, currency="USD")
                session.add(asset)
                await session.commit()
                await session.refresh(asset)
            # candles response: t (timestamps), c (close)
            for ts, price in zip(data.get("t", []), data.get("c", [])):
                q = Quote(asset_id=asset.id, ts=datetime.fromtimestamp(ts, tz=timezone.utc), price=float(price))
                session.add(q)
            await session.commit()

    asyncio.run(run())


@celery_app.task
def process_excel_task(file_path: str):
    async def run():
        df = pd.read_excel(file_path)
        # expected columns: symbol, name, currency
        session_factory = async_sessionmaker(engine, expire_on_commit=False, class_=AsyncSession)
        async with session_factory() as session:
            for _, row in df.iterrows():
                symbol = str(row.get("symbol") or "").strip()
                name = str(row.get("name") or symbol)
                currency = str(row.get("currency") or "USD").strip()
                if not symbol:
                    continue
                res = await session.execute(select(Asset).where(Asset.symbol == symbol))
                asset = res.scalar_one_or_none()
                if not asset:
                    asset = Asset(symbol=symbol, name=name, currency=currency)
                    session.add(asset)
            await session.commit()

    asyncio.run(run())