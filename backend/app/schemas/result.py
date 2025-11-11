import uuid
from datetime import date
from .common import StrictModel


class ResultOut(StrictModel):
    id: uuid.UUID
    portfolio_id: uuid.UUID
    month: date
    pnl: float