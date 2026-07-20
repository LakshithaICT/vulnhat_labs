from app.config import get_settings
from app.services.auth.base import AuthVerifier
from app.services.auth.firebase_verifier import FirebaseAuthVerifier

_verifier: AuthVerifier | None = None


def get_auth_verifier() -> AuthVerifier:
    """The env-driven swap point: flip AUTH_MODE=firebase and provide
    GOOGLE_APPLICATION_CREDENTIALS + FIREBASE_PROJECT_ID to move off dev auth.
    Dev mode never calls this — POST /auth/dev-login trusts the request body
    directly since there's no upstream token to verify locally."""
    global _verifier
    settings = get_settings()
    if settings.auth_mode != "firebase":
        raise RuntimeError("get_auth_verifier() called while AUTH_MODE != firebase")
    if _verifier is None:
        _verifier = FirebaseAuthVerifier()
    return _verifier
