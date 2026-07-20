from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy.orm import Session

from app.config import get_settings
from app.core.security import clear_session_cookie, create_session_token, get_current_user, set_session_cookie
from app.db.session import get_db
from app.models.user import User
from app.schemas.user import DevLoginRequest, FirebaseLoginRequest, UserOut
from app.services.auth.factory import get_auth_verifier
from app.services.auth.user_service import upsert_user

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/dev-login", response_model=UserOut)
def dev_login(payload: DevLoginRequest, response: Response, db: Session = Depends(get_db)):
    settings = get_settings()
    if settings.auth_mode != "dev":
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Dev auth is disabled")

    user = upsert_user(db, email=payload.email, display_name=payload.display_name, firebase_uid=None)
    token = create_session_token(user.id)
    set_session_cookie(response, token)
    return user


@router.post("/firebase-login", response_model=UserOut)
async def firebase_login(payload: FirebaseLoginRequest, response: Response, db: Session = Depends(get_db)):
    settings = get_settings()
    if settings.auth_mode != "firebase":
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Firebase auth is disabled")

    verifier = get_auth_verifier()
    try:
        identity = await verifier.verify(payload.id_token)
    except Exception as exc:  # firebase_admin raises various ValueError/auth exceptions on bad tokens
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid Firebase ID token") from exc

    user = upsert_user(
        db, email=identity.email, display_name=identity.display_name, firebase_uid=identity.firebase_uid
    )
    token = create_session_token(user.id)
    set_session_cookie(response, token)
    return user


@router.post("/logout")
def logout(response: Response):
    clear_session_cookie(response)
    return {"ok": True}


@router.get("/me", response_model=UserOut)
def me(user: User = Depends(get_current_user)):
    return user
