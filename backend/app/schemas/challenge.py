import uuid
from datetime import datetime

from pydantic import BaseModel, Field


class TagOut(BaseModel):
    id: int
    slug: str
    name: str
    model_config = {"from_attributes": True}


class HintOut(BaseModel):
    text: str
    point_cost: int = 0


class AttachmentOut(BaseModel):
    filename: str
    url: str


class ChallengeSummary(BaseModel):
    id: uuid.UUID
    slug: str
    title: str
    category: str  # 'red' | 'blue'
    difficulty: str
    points_base: int
    tags: list[str]
    requires_lab: bool
    is_featured: bool
    is_coming_soon: bool
    solved: bool


class ChallengeDetail(ChallengeSummary):
    description_md: str | None
    grading_method: str
    flag_type: str | None
    lab_ttl_minutes: int
    hints: list[HintOut]
    attachments: list[AttachmentOut]
    checkov_check_ids: list[str] | None


class ChallengeAdminOut(BaseModel):
    id: uuid.UUID
    slug: str
    title: str
    description_md: str | None
    category_id: int
    difficulty: str
    points_base: int
    flag_type: str | None
    grading_method: str
    checkov_check_ids: list[str] | None
    docker_config_ref: str | None
    terraform_module_ref: str | None
    requires_lab: bool
    lab_ttl_minutes: int
    hints_json: list
    attachments_json: list
    is_enabled: bool
    is_coming_soon: bool
    is_featured: bool
    tag_ids: list[int]
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class ChallengeWriteRequest(BaseModel):
    slug: str = Field(min_length=1, max_length=100, pattern=r"^[a-z0-9][a-z0-9-]*$")
    title: str = Field(min_length=1, max_length=200)
    description_md: str | None = None
    category_id: int
    difficulty: str = "easy"
    points_base: int = Field(default=100, ge=0)
    flag_type: str | None = None  # 'dynamic' | 'static' | None
    static_flag_plain: str | None = None  # write-only; hashed server-side, never returned
    grading_method: str  # 'flag' | 'state' | 'checkov'
    checkov_check_ids: list[str] | None = None
    docker_config_ref: str | None = None
    terraform_module_ref: str | None = None
    requires_lab: bool = False
    lab_ttl_minutes: int = Field(default=45, ge=5, le=480)
    hints_json: list[HintOut] = []
    attachments_json: list[AttachmentOut] = []
    is_enabled: bool = True
    is_coming_soon: bool = False
    is_featured: bool = False
    tag_ids: list[int] = []
