import uuid
from datetime import datetime

from sqlalchemy import DateTime, ForeignKey, Index, Integer, String, Text, func, text
from sqlalchemy.dialects.postgresql import JSONB, UUID
from sqlalchemy.orm import Mapped, mapped_column

from app.db.session import Base
from app.models.base import uuid_pk

ACTIVE_LAB_STATUSES = ("queued", "provisioning", "running")


class LabInstance(Base):
    __tablename__ = "lab_instances"
    __table_args__ = (
        # DB-level backstop for the per-user concurrency cap (default 1 active
        # lab) — the real race guard, not just the application-level check.
        Index(
            "ix_lab_instances_one_active_per_user",
            "user_id",
            unique=True,
            postgresql_where=text("status IN ('queued', 'provisioning', 'running')"),
        ),
    )

    id: Mapped[uuid.UUID] = uuid_pk()
    challenge_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), ForeignKey("challenges.id"), nullable=False)
    user_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)

    status: Mapped[str] = mapped_column(String, nullable=False, default="queued")
    instance_flag: Mapped[str | None] = mapped_column(String, nullable=True)
    terraform_workdir: Mapped[str] = mapped_column(String, nullable=False)
    network_name: Mapped[str | None] = mapped_column(String, nullable=True)
    ttyd_host_port: Mapped[int | None] = mapped_column(Integer, nullable=True)
    connection_info_json: Mapped[dict | None] = mapped_column(JSONB, nullable=True)

    requested_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    started_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    expires_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    destroyed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)

    error_message: Mapped[str | None] = mapped_column(Text, nullable=True)
