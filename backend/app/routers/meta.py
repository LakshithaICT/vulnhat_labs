from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.challenge import Category, Tag
from app.schemas.challenge import TagOut

router = APIRouter(tags=["meta"])


class CategoryOut(TagOut):
    pass


@router.get("/categories", response_model=list[CategoryOut])
def list_categories(db: Session = Depends(get_db)):
    return db.execute(select(Category)).scalars().all()


@router.get("/tags", response_model=list[TagOut])
def list_tags(db: Session = Depends(get_db)):
    return db.execute(select(Tag)).scalars().all()
