import uuid
from datetime import datetime

from pydantic import BaseModel


class AdminUserOut(BaseModel):
    id: uuid.UUID
    email: str
    display_name: str | None
    role: str
    is_banned: bool
    created_at: datetime
    last_login_at: datetime | None

    model_config = {"from_attributes": True}


class AdminUserUpdate(BaseModel):
    role: str | None = None
    is_banned: bool | None = None


class AdminSubmissionOut(BaseModel):
    id: uuid.UUID
    challenge_slug: str
    submitted_value: str
    is_correct: bool
    points_awarded: int
    created_at: datetime


class AdminLabInstanceOut(BaseModel):
    id: uuid.UUID
    user_email: str
    challenge_slug: str
    status: str
    ttyd_host_port: int | None
    requested_at: datetime
    started_at: datetime | None
    expires_at: datetime | None
    error_message: str | None
