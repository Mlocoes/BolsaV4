from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from ..core.db import SessionLocal
from ..models.operation import Operation
from ..schemas.operation import OperationCreate, OperationOut
from .deps import get_current_user_id

router = APIRouter(prefix="/api/v1/operations", tags=["operations"])


async def get_db() -> AsyncSession:
    async with SessionLocal() as session:
        yield session


@router.get("/", response_model=list[OperationOut])
async def list_operations(db: AsyncSession = Depends(get_db), user_id: str = Depends(get_current_user_id)):
    res = await db.execute(select(Operation))
    return res.scalars().all()


@router.post("/", response_model=OperationOut)
async def create_operation(payload: OperationCreate, db: AsyncSession = Depends(get_db), user_id: str = Depends(get_current_user_id)):
    op = Operation(
        portfolio_id=payload.portfolio_id,
        asset_id=payload.asset_id,
        type=payload.type,
        quantity=payload.quantity,
        price=payload.price,
    )
    db.add(op)
    await db.commit()
    await db.refresh(op)
    return op