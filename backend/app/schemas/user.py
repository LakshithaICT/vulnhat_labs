import uuid

from pydantic import BaseModel, Field


class UserOut(BaseModel):
    id: uuid.UUID
    email: str
    display_name: str | None
    role: str
    is_banned: bool

    model_config = {"from_attributes": True}


class DevLoginRequest(BaseModel):
    email: str = Field(min_length=3, max_length=255)
    display_name: str | None = None


class FirebaseLoginRequest(BaseModel):
    id_token: str
