from sqlalchemy import Boolean, CheckConstraint, Numeric, String
from sqlalchemy.orm import Mapped, mapped_column

from app.db.session import Base


class ScoringConfig(Base):
    """Singleton row (id is always True) holding the admin-editable scoring rules."""

    __tablename__ = "scoring_config"
    __table_args__ = (CheckConstraint("id", name="ck_scoring_config_singleton"),)

    id: Mapped[bool] = mapped_column(Boolean, primary_key=True, default=True)
    first_blood_bonus_pct: Mapped[float] = mapped_column(Numeric, nullable=False, default=0.10)
    decay_min_points_pct: Mapped[float] = mapped_column(Numeric, nullable=False, default=0.20)
    decay_curve: Mapped[str] = mapped_column(String, nullable=False, default="linear")
