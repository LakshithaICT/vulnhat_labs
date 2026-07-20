from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.security import require_admin
from app.db.session import get_db
from app.models.scoring_config import ScoringConfig
from app.schemas.misc import ScoringConfigOut, ScoringConfigUpdate

router = APIRouter(prefix="/admin/scoring-config", tags=["admin:scoring"], dependencies=[Depends(require_admin)])


def _get_or_create(db: Session) -> ScoringConfig:
    config = db.execute(select(ScoringConfig)).scalars().one_or_none()
    if config is None:
        config = ScoringConfig(id=True)
        db.add(config)
        db.commit()
        db.refresh(config)
    return config


@router.get("", response_model=ScoringConfigOut)
def get_scoring_config(db: Session = Depends(get_db)):
    return _get_or_create(db)


@router.patch("", response_model=ScoringConfigOut)
def update_scoring_config(payload: ScoringConfigUpdate, db: Session = Depends(get_db)):
    config = _get_or_create(db)
    config.first_blood_bonus_pct = payload.first_blood_bonus_pct
    config.decay_min_points_pct = payload.decay_min_points_pct
    config.decay_curve = payload.decay_curve
    db.commit()
    db.refresh(config)
    return config
