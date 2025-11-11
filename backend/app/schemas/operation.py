import uuid
from .common import StrictModel


class OperationCreate(StrictModel):
    portfolio_id: uuid.UUID
    asset_id: uuid.UUID
    type: str  # BUY or SELL
    quantity: float
    price: float


class OperationOut(StrictModel):
    id: uuid.UUID
    portfolio_id: uuid.UUID
    asset_id: uuid.UUID
    type: str
    quantity: float
    price: float