import uuid
from .common import StrictModel


class PortfolioCreate(StrictModel):
    name: str


class PortfolioOut(StrictModel):
    id: uuid.UUID
    name: str
    owner_id: uuid.UUID | None