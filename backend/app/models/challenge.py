import uuid
from datetime import datetime

from sqlalchemy import (
    ARRAY,
    Boolean,
    Column,
    DateTime,
    ForeignKey,
    Integer,
    SmallInteger,
    String,
    Table,
    Text,
    func,
)
from sqlalchemy.dialects.postgresql import JSONB, UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.session import Base
from app.models.base import uuid_pk


class Category(Base):
    __tablename__ = "categories"

    id: Mapped[int] = mapped_column(SmallInteger, primary_key=True, autoincrement=True)
    slug: Mapped[str] = mapped_column(String, unique=True, nullable=False)  # 'red' | 'blue'
    name: Mapped[str] = mapped_column(String, nullable=False)


class Tag(Base):
    __tablename__ = "tags"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    slug: Mapped[str] = mapped_column(String, unique=True, nullable=False)
    name: Mapped[str] = mapped_column(String, nullable=False)


challenge_tags = Table(
    "challenge_tags",
    Base.metadata,
    Column("challenge_id", UUID(as_uuid=True), ForeignKey("challenges.id", ondelete="CASCADE"), primary_key=True),
    Column("tag_id", Integer, ForeignKey("tags.id", ondelete="CASCADE"), primary_key=True),
)


class Challenge(Base):
    __tablename__ = "challenges"

    id: Mapped[uuid.UUID] = uuid_pk()
    slug: Mapped[str] = mapped_column(String, unique=True, nullable=False, index=True)
    title: Mapped[str] = mapped_column(String, nullable=False)
    description_md: Mapped[str | None] = mapped_column(Text, nullable=True)

    category_id: Mapped[int] = mapped_column(SmallInteger, ForeignKey("categories.id"), nullable=False)
    category: Mapped["Category"] = relationship()

    difficulty: Mapped[str] = mapped_column(String, nullable=False, default="easy")
    points_base: Mapped[int] = mapped_column(Integer, nullable=False, default=100)

    flag_type: Mapped[str | None] = mapped_column(String, nullable=True)  # 'dynamic' | 'static' | None
    static_flag_hash: Mapped[str | None] = mapped_column(String, nullable=True)

    grading_method: Mapped[str] = mapped_column(String, nullable=False)  # 'flag' | 'state' | 'checkov'
    checkov_check_ids: Mapped[list[str] | None] = mapped_column(ARRAY(String), nullable=True)

    docker_config_ref: Mapped[str | None] = mapped_column(String, nullable=True)
    terraform_module_ref: Mapped[str | None] = mapped_column(String, nullable=True)

    requires_lab: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    lab_ttl_minutes: Mapped[int] = mapped_column(Integer, nullable=False, default=45)

    hints_json: Mapped[list] = mapped_column(JSONB, nullable=False, default=list)
    attachments_json: Mapped[list] = mapped_column(JSONB, nullable=False, default=list)

    is_enabled: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True)
    is_coming_soon: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    is_featured: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    is_king_of_hill: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)

    created_by: Mapped[uuid.UUID | None] = mapped_column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )

    tags: Mapped[list["Tag"]] = relationship(secondary=challenge_tags)
