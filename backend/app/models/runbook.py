"""
Runbook model.
"""
from datetime import datetime
from typing import Optional, List, TYPE_CHECKING
from sqlalchemy import String, Text, DateTime, ForeignKey, JSON, Enum, Boolean
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.dialects.postgresql import UUID
import uuid
import enum

from app.db.session import Base

if TYPE_CHECKING:
    from app.models.tenant import Tenant


class RunbookStatus(str, enum.Enum):
    """Runbook status."""
    DRAFT = "draft"
    ACTIVE = "active"
    DEPRECATED = "deprecated"
    ARCHIVED = "archived"


class ExecutionStatus(str, enum.Enum):
    """Runbook execution status."""
    PENDING = "pending"
    PENDING_APPROVAL = "pending_approval"
    APPROVED = "approved"
    REJECTED = "rejected"
    RUNNING = "running"
    COMPLETED = "completed"
    FAILED = "failed"
    CANCELLED = "cancelled"
    ROLLED_BACK = "rolled_back"


class Runbook(Base):
    """Runbook model."""
    __tablename__ = "runbooks"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
    )

    # Tenant
    tenant_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("tenants.id"),
        index=True,
    )

    # Identification
    name: Mapped[str] = mapped_column(String(255), index=True)
    slug: Mapped[str] = mapped_column(String(255), index=True)
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)

    # Classification
    category: Mapped[str] = mapped_column(String(100))  # remediation, diagnostic, maintenance
    tags: Mapped[List[str]] = mapped_column(JSON, default=list)

    # Content (YAML definition)
    definition: Mapped[dict] = mapped_column(JSON)

    # Parameters schema
    parameters_schema: Mapped[dict] = mapped_column(JSON, default=dict)

    # Approval settings
    requires_approval: Mapped[bool] = mapped_column(Boolean, default=True)
    approval_roles: Mapped[List[str]] = mapped_column(JSON, default=list)

    # Execution settings
    dry_run_enabled: Mapped[bool] = mapped_column(Boolean, default=True)
    rollback_enabled: Mapped[bool] = mapped_column(Boolean, default=True)
    timeout_seconds: Mapped[int] = mapped_column(default=300)
    max_retries: Mapped[int] = mapped_column(default=0)

    # Trigger conditions
    trigger_conditions: Mapped[dict] = mapped_column(JSON, default=dict)
    auto_trigger: Mapped[bool] = mapped_column(Boolean, default=False)

    # Status
    status: Mapped[RunbookStatus] = mapped_column(
        Enum(RunbookStatus),
        default=RunbookStatus.DRAFT,
    )

    # Version
    version: Mapped[int] = mapped_column(default=1)

    # Timestamps
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=datetime.utcnow, onupdate=datetime.utcnow
    )
    created_by: Mapped[Optional[uuid.UUID]] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id"),
        nullable=True,
    )

    # Relationships
    tenant: Mapped["Tenant"] = relationship("Tenant", back_populates="runbooks")
    executions: Mapped[List["RunbookExecution"]] = relationship(
        "RunbookExecution", back_populates="runbook", cascade="all, delete-orphan"
    )

    def __repr__(self) -> str:
        return f"<Runbook {self.name}>"


class RunbookExecution(Base):
    """Runbook execution model."""
    __tablename__ = "runbook_executions"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
    )

    runbook_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("runbooks.id"),
        index=True,
    )

    # Execution context
    tenant_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("tenants.id"),
        index=True,
    )

    # Parameters
    parameters: Mapped[dict] = mapped_column(JSON, default=dict)

    # Status
    status: Mapped[ExecutionStatus] = mapped_column(
        Enum(ExecutionStatus),
        default=ExecutionStatus.PENDING,
    )

    # Dry run
    is_dry_run: Mapped[bool] = mapped_column(Boolean, default=False)

    # Execution details
    steps_total: Mapped[int] = mapped_column(default=0)
    steps_completed: Mapped[int] = mapped_column(default=0)
    current_step: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)

    # Results
    output: Mapped[dict] = mapped_column(JSON, default=dict)
    error: Mapped[Optional[str]] = mapped_column(Text, nullable=True)

    # Approval
    approved_by: Mapped[Optional[uuid.UUID]] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id"),
        nullable=True,
    )
    approved_at: Mapped[Optional[datetime]] = mapped_column(DateTime, nullable=True)
    approval_comment: Mapped[Optional[str]] = mapped_column(Text, nullable=True)

    # Triggered by
    triggered_by: Mapped[Optional[uuid.UUID]] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id"),
        nullable=True,
    )
    trigger_source: Mapped[str] = mapped_column(String(50), default="manual")  # manual, automation, incident
    trigger_reference: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)

    # Timestamps
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    started_at: Mapped[Optional[datetime]] = mapped_column(DateTime, nullable=True)
    completed_at: Mapped[Optional[datetime]] = mapped_column(DateTime, nullable=True)

    # Duration
    duration_seconds: Mapped[Optional[int]] = mapped_column(nullable=True)

    # Relationships
    runbook: Mapped["Runbook"] = relationship("Runbook", back_populates="executions")

    def __repr__(self) -> str:
        return f"<RunbookExecution {self.id}>"
