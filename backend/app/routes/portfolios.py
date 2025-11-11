from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from ..core.db import SessionLocal
from ..models.portfolio import Portfolio
from ..schemas.portfolio import PortfolioCreate, PortfolioOut
from .deps import get_current_user_id

router = APIRouter(prefix="/api/v1/portfolios", tags=["portfolios"])


async def get_db() -> AsyncSession:
    async with SessionLocal() as session:
        yield session


@router.get("/", response_model=list[PortfolioOut])
async def list_portfolios(db: AsyncSession = Depends(get_db), user_id: str = Depends(get_current_user_id)):
    res = await db.execute(select(Portfolio))
    return res.scalars().all()


@router.post("/", response_model=PortfolioOut)
async def create_portfolio(payload: PortfolioCreate, db: AsyncSession = Depends(get_db), user_id: str = Depends(get_current_user_id)):
    p = Portfolio(name=payload.name, owner_id=user_id)
    db.add(p)
    await db.commit()
    await db.refresh(p)
    return p