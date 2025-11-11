import uuid
from sqlalchemy import ForeignKey, Date, Float, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column
from ..core.db import Base


class Result(Base):
    __tablename__ = "results"

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    portfolio_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("portfolios.id", ondelete="CASCADE"), index=True)
    month: Mapped[Date] = mapped_column(Date, index=True)
    pnl: Mapped[float] = mapped_column(Float)

    __table_args__ = (UniqueConstraint("portfolio_id", "month", name="uq_portfolio_month"),)