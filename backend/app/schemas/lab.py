import uuid
from datetime import datetime

from pydantic import BaseModel


class LabInstanceOut(BaseModel):
    id: uuid.UUID
    challenge_id: uuid.UUID
    status: str
    ttyd_url_path: str | None = None
    requested_at: datetime
    started_at: datetime | None
    expires_at: datetime | None
    error_message: str | None = None

    model_config = {"from_attributes": True}
