from fastapi import APIRouter, Depends, HTTPException, status, Request
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from ..core.db import SessionLocal
from ..core.security import verify_password, hash_password, token_store
from ..schemas.user import LoginIn, TokenOut, UserCreate, UserOut
from ..models.user import User
from ..core.rate_limit import limiter


router = APIRouter(prefix="/api/v1/auth", tags=["auth"])


async def get_db() -> AsyncSession:
    async with SessionLocal() as session:
        yield session


@router.post("/login", response_model=TokenOut)
@limiter.limit("10/minute")
async def login(request: Request, payload: LoginIn, db: AsyncSession = Depends(get_db)):
    stmt = select(User).where(User.email == payload.email)
    res = await db.execute(stmt)
    user = res.scalar_one_or_none()
    if not user or not verify_password(payload.password, user.hashed_password):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid credentials")
    token = token_store.issue(str(user.id))
    return TokenOut(token=token)


@router.post("/logout")
async def logout(token: TokenOut):
    token_store.invalidate(token.token)
    return {"ok": True}


@router.post("/register", response_model=UserOut)
@limiter.limit("5/minute")
async def register(request: Request, payload: UserCreate, db: AsyncSession = Depends(get_db)):
    stmt = select(User).where(User.email == payload.email)
    if (await db.execute(stmt)).scalar_one_or_none():
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Email already registered")
    user = User(email=payload.email, hashed_password=hash_password(payload.password))
    db.add(user)
    await db.commit()
    await db.refresh(user)
    return user