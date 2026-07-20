import uuid
from pathlib import Path

from fastapi import APIRouter, Depends, HTTPException, Query, status
from fastapi.responses import PlainTextResponse
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.config import get_settings
from app.core.security import get_current_user_optional
from app.db.session import get_db
from app.models.challenge import Category, Challenge
from app.models.submission import Submission
from app.models.user import User
from app.schemas.challenge import AttachmentOut, ChallengeDetail, ChallengeSummary, HintOut

router = APIRouter(prefix="/challenges", tags=["challenges"])


def _solved_challenge_ids(db: Session, user: User | None) -> set[uuid.UUID]:
    if user is None:
        return set()
    rows = db.execute(
        select(Submission.challenge_id).where(Submission.user_id == user.id, Submission.is_correct.is_(True))
    ).scalars()
    return set(rows)


def _to_summary(challenge: Challenge, solved_ids: set[uuid.UUID]) -> ChallengeSummary:
    return ChallengeSummary(
        id=challenge.id,
        slug=challenge.slug,
        title=challenge.title,
        category=challenge.category.slug,
        difficulty=challenge.difficulty,
        points_base=challenge.points_base,
        tags=[t.slug for t in challenge.tags],
        requires_lab=challenge.requires_lab,
        is_featured=challenge.is_featured,
        is_coming_soon=challenge.is_coming_soon,
        solved=challenge.id in solved_ids,
    )


@router.get("", response_model=list[ChallengeSummary])
def list_challenges(
    category: str | None = Query(default=None, description="'red' or 'blue'"),
    difficulty: str | None = Query(default=None),
    tag: str | None = Query(default=None),
    solved: bool | None = Query(default=None),
    db: Session = Depends(get_db),
    user: User | None = Depends(get_current_user_optional),
):
    stmt = (
        select(Challenge)
        .options(selectinload(Challenge.category), selectinload(Challenge.tags))
        .where(Challenge.is_enabled.is_(True))
        .order_by(Challenge.is_featured.desc(), Challenge.created_at.asc())
    )
    if category:
        stmt = stmt.join(Category).where(Category.slug == category)
    if difficulty:
        stmt = stmt.where(Challenge.difficulty == difficulty)

    challenges = list(db.execute(stmt).scalars().unique())

    if tag:
        challenges = [c for c in challenges if tag in {t.slug for t in c.tags}]

    solved_ids = _solved_challenge_ids(db, user)

    if solved is not None:
        challenges = [c for c in challenges if (c.id in solved_ids) == solved]

    return [_to_summary(c, solved_ids) for c in challenges]


@router.get("/{slug}", response_model=ChallengeDetail)
def get_challenge(
    slug: str,
    db: Session = Depends(get_db),
    user: User | None = Depends(get_current_user_optional),
):
    challenge = (
        db.execute(
            select(Challenge)
            .options(selectinload(Challenge.category), selectinload(Challenge.tags))
            .where(Challenge.slug == slug, Challenge.is_enabled.is_(True))
        )
        .scalars()
        .one_or_none()
    )
    if challenge is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Challenge not found")

    solved_ids = _solved_challenge_ids(db, user)
    summary = _to_summary(challenge, solved_ids)

    return ChallengeDetail(
        **summary.model_dump(),
        description_md=challenge.description_md,
        grading_method=challenge.grading_method,
        flag_type=challenge.flag_type,
        lab_ttl_minutes=challenge.lab_ttl_minutes,
        hints=[HintOut(**h) for h in challenge.hints_json],
        attachments=[AttachmentOut(**a) for a in challenge.attachments_json],
        checkov_check_ids=challenge.checkov_check_ids,
    )


@router.get("/{slug}/template", response_class=PlainTextResponse)
def get_challenge_template(slug: str, db: Session = Depends(get_db)):
    """Serves challenges/<category>/<slug>/submission_template.tf — the
    starter file for checkov-graded IaC challenges. Read-only content mounted
    into the backend container; nothing here executes the file."""
    challenge = db.execute(
        select(Challenge).options(selectinload(Challenge.category)).where(Challenge.slug == slug, Challenge.is_enabled.is_(True))
    ).scalars().one_or_none()
    if challenge is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Challenge not found")

    settings = get_settings()
    path = Path(settings.challenges_dir) / challenge.category.slug / challenge.slug / "submission_template.tf"
    if not path.is_file():
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="No template file for this challenge")

    return path.read_text()
