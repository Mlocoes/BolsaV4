from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from ..core.db import SessionLocal
from ..models.result import Result
from ..schemas.result import ResultOut
from .deps import get_current_user_id

router = APIRouter(prefix="/api/v1/results", tags=["results"])


async def get_db() -> AsyncSession:
    async with SessionLocal() as session:
        yield session


@router.get("/", response_model=list[ResultOut])
async def list_results(db: AsyncSession = Depends(get_db), user_id: str = Depends(get_current_user_id)):
    res = await db.execute(select(Result))
    return res.scalars().all()