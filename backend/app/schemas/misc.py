import uuid
from datetime import datetime

from pydantic import BaseModel


class LeaderboardRow(BaseModel):
    rank: int
    user_id: uuid.UUID
    display_name: str | None
    email: str
    total_points: int
    solve_count: int
    last_solve_at: datetime | None


class SolvedChallengeOut(BaseModel):
    slug: str
    title: str
    category: str
    points_awarded: int
    solved_at: datetime


class ProfileOut(BaseModel):
    user_id: uuid.UUID
    display_name: str | None
    email: str
    total_points: int
    solve_count: int
    solved: list[SolvedChallengeOut]


class WriteupCreate(BaseModel):
    challenge_id: uuid.UUID
    content_md: str
    is_published: bool = False


class WriteupOut(BaseModel):
    id: uuid.UUID
    user_id: uuid.UUID
    challenge_id: uuid.UUID
    content_md: str
    is_published: bool
    created_at: datetime

    model_config = {"from_attributes": True}


class ScoringConfigOut(BaseModel):
    first_blood_bonus_pct: float
    decay_min_points_pct: float
    decay_curve: str


class ScoringConfigUpdate(BaseModel):
    first_blood_bonus_pct: float
    decay_min_points_pct: float
    decay_curve: str


class AnnouncementOut(BaseModel):
    id: uuid.UUID
    title: str
    body_md: str
    is_motd: bool
    is_active: bool
    created_at: datetime

    model_config = {"from_attributes": True}


class AnnouncementWrite(BaseModel):
    title: str
    body_md: str
    is_motd: bool = False
    is_active: bool = True
