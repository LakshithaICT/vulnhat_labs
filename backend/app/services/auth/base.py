from dataclasses import dataclass
from typing import Protocol


@dataclass
class VerifiedIdentity:
    email: str
    display_name: str | None
    firebase_uid: str | None


class AuthVerifier(Protocol):
    """Verifies an upstream identity token and returns the claims we care about.

    Implementations never touch the local `users` table or issue sessions —
    that happens once, uniformly, in the auth router regardless of which
    verifier produced the identity. This is what lets routers depend on a
    single get_current_user() without caring whether the caller signed in via
    Firebase or the dev-mode path.
    """

    async def verify(self, token: str) -> VerifiedIdentity: ...
