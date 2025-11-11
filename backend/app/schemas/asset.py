import uuid
from .common import StrictModel


class AssetCreate(StrictModel):
    symbol: str
    name: str
    currency: str = "USD"


class AssetOut(StrictModel):
    id: uuid.UUID
    symbol: str
    name: str
    currency: str