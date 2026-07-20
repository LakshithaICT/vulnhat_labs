from datetime import datetime, timezone

from sqlalchemy.orm import Session

from app.config import get_settings
from app.models.user import User


def upsert_user(db: Session, *, email: str, display_name: str | None, firebase_uid: str | None) -> User:
    settings = get_settings()
    email = email.strip().lower()

    user = db.query(User).filter(User.email == email).one_or_none()
    if user is None:
        role = "admin" if settings.bootstrap_admin_email and email == settings.bootstrap_admin_email.lower() else "user"
        user = User(email=email, display_name=display_name, firebase_uid=firebase_uid, role=role)
        db.add(user)
    else:
        if display_name:
            user.display_name = display_name
        if firebase_uid:
            user.firebase_uid = firebase_uid

    user.last_login_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(user)
    return user
