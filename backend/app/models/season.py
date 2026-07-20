import uuid
from datetime import datetime

from sqlalchemy import Boolean, DateTime, ForeignKey, Integer, String, UniqueConstraint
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column

from app.db.session import Base
from app.models.base import uuid_pk


class Season(Base):
    __tablename__ = "seasons"

    id: Mapped[uuid.UUID] = uuid_pk()
    name: Mapped[str] = mapped_column(String, nullable=False)
    starts_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    ends_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    is_active: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True)


class Score(Base):
    """Materialized per-season leaderboard row, refreshed on each correct submission."""

    __tablename__ = "scores"
    __table_args__ = (UniqueConstraint("season_id", "user_id", name="uq_scores_season_user"),)

    id: Mapped[uuid.UUID] = uuid_pk()
    season_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), ForeignKey("seasons.id"), nullable=False)
    user_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    total_points: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    solve_count: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    last_solve_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
