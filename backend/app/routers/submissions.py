from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.security import get_current_user
from app.db.session import get_db
from app.models.challenge import Challenge
from app.models.submission import Submission
from app.models.user import User
from app.schemas.submission import SubmissionRequest, SubmissionResult
from app.services.grading.checkov_grader import CheckovRunError, grade_checkov
from app.services.grading.flag_grader import grade_dynamic_flag, grade_static_flag
from app.services.scoring.award import award_solve

router = APIRouter(prefix="/challenges", tags=["submissions"])


@router.post("/{slug}/submit", response_model=SubmissionResult)
def submit_solution(
    slug: str,
    payload: SubmissionRequest,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    challenge = db.execute(
        select(Challenge).where(Challenge.slug == slug, Challenge.is_enabled.is_(True))
    ).scalars().one_or_none()
    if challenge is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Challenge not found")
    if challenge.is_coming_soon:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="This challenge isn't open yet")

    already_solved = db.execute(
        select(Submission).where(
            Submission.user_id == user.id, Submission.challenge_id == challenge.id, Submission.is_correct.is_(True)
        )
    ).scalars().first()
    if already_solved:
        return SubmissionResult(is_correct=True, points_awarded=0, message="Already solved")

    lab_instance_id = None
    detail: dict | None = None

    if challenge.grading_method == "flag":
        if challenge.flag_type == "dynamic":
            is_correct, lab_instance_id = grade_dynamic_flag(
                db, user_id=user.id, challenge_id=challenge.id, submitted_value=payload.value
            )
        elif challenge.flag_type == "static":
            is_correct = grade_static_flag(challenge, payload.value)
        else:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Challenge has no flag_type configured")

    elif challenge.grading_method == "checkov":
        try:
            is_correct, detail = grade_checkov(
                submitted_tf=payload.value, required_check_ids=challenge.checkov_check_ids or []
            )
        except CheckovRunError as exc:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc)) from exc

    elif challenge.grading_method == "state":
        raise HTTPException(status_code=status.HTTP_501_NOT_IMPLEMENTED, detail="State-based grading not available")

    else:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="Unknown grading method")

    submission = Submission(
        user_id=user.id,
        challenge_id=challenge.id,
        lab_instance_id=lab_instance_id,
        submitted_value=payload.value,
        is_correct=is_correct,
        grading_method=challenge.grading_method,
        grading_detail_json=detail,
        points_awarded=0,
    )
    db.add(submission)

    points_awarded = 0
    if is_correct:
        db.flush()  # the just-inserted row must be visible to award_solve's solve-count query
        try:
            points_awarded = award_solve(
                db, user_id=user.id, challenge_id=challenge.id, base_points=challenge.points_base
            )
            submission.points_awarded = points_awarded
            db.commit()
        except IntegrityError:
            # Race: another correct submission for this user/challenge landed
            # first (partial unique index backstop). Their solve stands.
            db.rollback()
            return SubmissionResult(is_correct=True, points_awarded=0, message="Already solved")
    else:
        db.commit()

    return SubmissionResult(is_correct=is_correct, points_awarded=points_awarded, detail=detail)
