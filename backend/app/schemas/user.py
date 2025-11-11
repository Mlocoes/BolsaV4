import uuid
from pydantic import EmailStr
from .common import StrictModel


class UserCreate(StrictModel):
    email: EmailStr
    password: str


class UserOut(StrictModel):
    id: uuid.UUID
    email: EmailStr
    is_active: bool
    role: str


class LoginIn(StrictModel):
    email: EmailStr
    password: str


class TokenOut(StrictModel):
    token: str