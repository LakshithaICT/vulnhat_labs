import uuid

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.challenge import Category, Challenge
from app.models.season import Score, Season
from app.models.submission import Submission
from app.models.user import User
from app.schemas.misc import LeaderboardRow, ProfileOut, SolvedChallengeOut

router = APIRouter(tags=["leaderboard"])


def _active_season(db: Session) -> Season | None:
    return db.execute(select(Season).where(Season.is_active.is_(True))).scalars().first()


@router.get("/leaderboard", response_model=list[LeaderboardRow])
def get_leaderboard(season_id: uuid.UUID | None = Query(default=None), db: Session = Depends(get_db)):
    season = db.get(Season, season_id) if season_id else _active_season(db)
    if season is None:
        return []

    rows = db.execute(
        select(Score, User)
        .join(User, User.id == Score.user_id)
        .where(Score.season_id == season.id)
        .order_by(Score.total_points.desc(), Score.last_solve_at.asc())
    ).all()

    return [
        LeaderboardRow(
            rank=i + 1,
            user_id=score.user_id,
            display_name=user.display_name,
            email=user.email,
            total_points=score.total_points,
            solve_count=score.solve_count,
            last_solve_at=score.last_solve_at,
        )
        for i, (score, user) in enumerate(rows)
    ]


@router.get("/users/{user_id}/profile", response_model=ProfileOut)
def get_profile(user_id: uuid.UUID, db: Session = Depends(get_db)):
    user = db.get(User, user_id)
    if user is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")

    season = _active_season(db)
    total_points = 0
    solve_count = 0
    if season is not None:
        score = db.execute(
            select(Score).where(Score.season_id == season.id, Score.user_id == user_id)
        ).scalars().one_or_none()
        if score is not None:
            total_points = score.total_points
            solve_count = score.solve_count

    solved_rows = db.execute(
        select(Submission, Challenge, Category)
        .join(Challenge, Challenge.id == Submission.challenge_id)
        .join(Category, Category.id == Challenge.category_id)
        .where(Submission.user_id == user_id, Submission.is_correct.is_(True))
        .order_by(Submission.created_at.desc())
    ).all()

    return ProfileOut(
        user_id=user.id,
        display_name=user.display_name,
        email=user.email,
        total_points=total_points,
        solve_count=solve_count,
        solved=[
            SolvedChallengeOut(
                slug=challenge.slug,
                title=challenge.title,
                category=category.slug,
                points_awarded=submission.points_awarded,
                solved_at=submission.created_at,
            )
            for submission, challenge, category in solved_rows
        ],
    )
