import secrets
from datetime import datetime, timedelta, timezone
from typing import Optional

from passlib.hash import argon2


class InMemoryTokenStore:
    def __init__(self):
        self._store: dict[str, dict] = {}

    def issue(self, user_id: str, ttl_minutes: int = 120) -> str:
        token = secrets.token_urlsafe(32)
        self._store[token] = {
            "user_id": user_id,
            "expires_at": datetime.now(timezone.utc) + timedelta(minutes=ttl_minutes),
        }
        return token

    def verify(self, token: str) -> Optional[str]:
        data = self._store.get(token)
        if not data:
            return None
        if datetime.now(timezone.utc) > data["expires_at"]:
            self._store.pop(token, None)
            return None
        return data["user_id"]

    def invalidate(self, token: str) -> None:
        self._store.pop(token, None)


token_store = InMemoryTokenStore()


def hash_password(password: str) -> str:
    return argon2.hash(password)


def verify_password(password: str, hashed: str) -> bool:
    try:
        return argon2.verify(password, hashed)
    except Exception:
        return False