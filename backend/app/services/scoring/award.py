import uuid
from datetime import datetime, timezone

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models.scoring_config import ScoringConfig
from app.models.season import Score, Season
from app.models.submission import Submission
from app.services.scoring.points import compute_points


def _get_or_create_scoring_config(db: Session) -> ScoringConfig:
    config = db.execute(select(ScoringConfig)).scalars().one_or_none()
    if config is None:
        config = ScoringConfig(id=True)
        db.add(config)
        db.flush()
    return config


def award_solve(db: Session, *, user_id: uuid.UUID, challenge_id: uuid.UUID, base_points: int) -> int:
    """Called once, right after a submission is confirmed correct and the
    Submission row inserted. Computes decayed/first-blood points, upserts the
    per-season materialized Score row, and returns the points awarded so the
    caller can stamp them onto the Submission row."""
    config = _get_or_create_scoring_config(db)

    solve_count_before = db.execute(
        select(func.count())
        .select_from(Submission)
        .where(Submission.challenge_id == challenge_id, Submission.is_correct.is_(True))
    ).scalar_one() - 1  # the just-inserted row is already counted; back it out

    points = compute_points(base_points, max(solve_count_before, 0), config)

    season = db.execute(select(Season).where(Season.is_active.is_(True))).scalars().first()
    if season is not None:
        score = db.execute(
            select(Score).where(Score.season_id == season.id, Score.user_id == user_id)
        ).scalars().one_or_none()
        if score is None:
            score = Score(season_id=season.id, user_id=user_id, total_points=0, solve_count=0)
            db.add(score)
        score.total_points += points
        score.solve_count += 1
        score.last_solve_at = datetime.now(timezone.utc)

    return points
