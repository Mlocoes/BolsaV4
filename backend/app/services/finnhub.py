import os
import httpx
from ..core.config import settings


BASE_URL = "https://finnhub.io/api/v1"


async def get_quote(symbol: str) -> dict:
    api_key = settings.finnhub_api_key or os.getenv("FINNHUB_API_KEY")
    async with httpx.AsyncClient(timeout=20) as client:
        resp = await client.get(f"{BASE_URL}/quote", params={"symbol": symbol, "token": api_key})
        resp.raise_for_status()
        return resp.json()


async def get_candles(symbol: str, resolution: str, fro: int, to: int) -> dict:
    api_key = settings.finnhub_api_key or os.getenv("FINNHUB_API_KEY")
    async with httpx.AsyncClient(timeout=30) as client:
        resp = await client.get(
            f"{BASE_URL}/stock/candle",
            params={"symbol": symbol, "resolution": resolution, "from": fro, "to": to, "token": api_key},
        )
        resp.raise_for_status()
        return resp.json()