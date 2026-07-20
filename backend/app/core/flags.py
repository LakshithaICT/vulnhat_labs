import hashlib
import secrets


def generate_dynamic_flag() -> str:
    return f"VULNHAT{{{secrets.token_hex(16)}}}"


def hash_flag(plain: str) -> str:
    return hashlib.sha256(plain.strip().encode()).hexdigest()
