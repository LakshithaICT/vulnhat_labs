from app.config import get_settings
from app.services.auth.base import VerifiedIdentity

_firebase_app = None


def _get_firebase_app():
    global _firebase_app
    if _firebase_app is None:
        import firebase_admin
        from firebase_admin import credentials

        settings = get_settings()
        cred = credentials.Certificate(settings.google_application_credentials)
        _firebase_app = firebase_admin.initialize_app(cred, {"projectId": settings.firebase_project_id})
    return _firebase_app


class FirebaseAuthVerifier:
    """Verifies real Firebase ID tokens via the Admin SDK. Only imported/used
    when AUTH_MODE=firebase — see services/auth/factory.py."""

    async def verify(self, token: str) -> VerifiedIdentity:
        from firebase_admin import auth as firebase_auth

        app = _get_firebase_app()
        decoded = firebase_auth.verify_id_token(token, app=app)
        return VerifiedIdentity(
            email=decoded["email"],
            display_name=decoded.get("name"),
            firebase_uid=decoded["uid"],
        )
