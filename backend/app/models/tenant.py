"""
Tenant model for multi-tenancy.
"""
from datetime import datetime
from typing import Optional, List, TYPE_CHECKING
from sqlalchemy import String, Boolean, DateTime, JSON
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.dialects.postgresql import UUID
import uuid

from app.db.session import Base

if TYPE_CHECKING:
    from app.models.user import User
    from app.models.incident import Incident
    from app.models.runbook import Runbook


class Tenant(Base):
    """Tenant model for multi-tenancy."""
    __tablename__ = "tenants"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
    )
    name: Mapped[str] = mapped_column(String(255), unique=True, index=True)
    slug: Mapped[str] = mapped_column(String(100), unique=True, index=True)

    # Settings
    settings: Mapped[dict] = mapped_column(JSON, default=dict)

    # LLM Configuration
    llm_provider: Mapped[str] = mapped_column(String(50), default="openai")
    llm_model: Mapped[str] = mapped_column(String(100), default="gpt-4-turbo")
    llm_api_key_encrypted: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)

    # Quotas
    max_users: Mapped[int] = mapped_column(default=100)
    max_incidents_per_month: Mapped[int] = mapped_column(default=10000)
    max_runbook_executions_per_day: Mapped[int] = mapped_column(default=1000)
    max_api_requests_per_minute: Mapped[int] = mapped_column(default=100)

    # Status
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)

    # Plan
    plan: Mapped[str] = mapped_column(String(50), default="free")  # free, pro, enterprise

    # Timestamps
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=datetime.utcnow, onupdate=datetime.utcnow
    )

    # Relationships
    users: Mapped[List["User"]] = relationship("User", back_populates="tenant")
    incidents: Mapped[List["Incident"]] = relationship("Incident", back_populates="tenant")
    runbooks: Mapped[List["Runbook"]] = relationship("Runbook", back_populates="tenant")

    def __repr__(self) -> str:
        return f"<Tenant {self.name}>"
