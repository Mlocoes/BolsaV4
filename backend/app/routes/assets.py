from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from ..core.db import SessionLocal
from ..models.asset import Asset
from ..schemas.asset import AssetCreate, AssetOut
from .deps import get_current_user_id

router = APIRouter(prefix="/api/v1/assets", tags=["assets"])


async def get_db() -> AsyncSession:
    async with SessionLocal() as session:
        yield session


@router.get("/", response_model=list[AssetOut])
async def list_assets(db: AsyncSession = Depends(get_db), user_id: str = Depends(get_current_user_id)):
    res = await db.execute(select(Asset))
    return res.scalars().all()


@router.post("/", response_model=AssetOut)
async def create_asset(payload: AssetCreate, db: AsyncSession = Depends(get_db), user_id: str = Depends(get_current_user_id)):
    asset = Asset(symbol=payload.symbol, name=payload.name, currency=payload.currency)
    db.add(asset)
    try:
        await db.commit()
    except Exception:
        await db.rollback()
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Asset conflict")
    await db.refresh(asset)
    return asset