import uuid
from datetime import datetime, timezone
from decimal import Decimal
from typing import Optional, Literal

from sqlalchemy import String, Numeric, DateTime, Text
from sqlalchemy.orm import Mapped, mapped_column
from pydantic import BaseModel, Field

from app.core.database import Base


# ── SQLAlchemy ORM model ──────────────────────────────────────────────────────

class Transaction(Base):
    __tablename__ = "transactions"

    id: Mapped[str] = mapped_column(
        String(36), primary_key=True, default=lambda: str(uuid.uuid4())
    )
    account_id: Mapped[str] = mapped_column(String(36), nullable=False, index=True)
    user_id:    Mapped[str] = mapped_column(String(36), nullable=False, index=True)
    type:       Mapped[str] = mapped_column(String(20), nullable=False)
    amount:     Mapped[Decimal] = mapped_column(Numeric(18, 2), nullable=False)
    balance_after: Mapped[Decimal] = mapped_column(Numeric(18, 2), nullable=False)
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    status:      Mapped[str] = mapped_column(String(20), default="completed")
    created_at:  Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=lambda: datetime.now(timezone.utc)
    )


# ── Pydantic schemas ──────────────────────────────────────────────────────────

class TransactionCreate(BaseModel):
    account_id: str
    type: Literal["deposit", "withdrawal", "transfer"]
    amount: float = Field(gt=0, description="Amount must be positive")
    description: Optional[str] = None
    to_account_id: Optional[str] = None  # reserved for transfers


class TransactionResponse(BaseModel):
    id: str
    account_id: str
    user_id: str
    type: str
    amount: float
    balance_after: float
    description: Optional[str]
    status: str
    created_at: datetime

    model_config = {"from_attributes": True}
