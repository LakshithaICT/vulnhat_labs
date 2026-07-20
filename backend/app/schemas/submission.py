from pydantic import BaseModel


class SubmissionRequest(BaseModel):
    value: str


class SubmissionResult(BaseModel):
    is_correct: bool
    points_awarded: int
    detail: dict | None = None
    message: str | None = None
