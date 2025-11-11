import os
import asyncio
from sqlalchemy.ext.asyncio import create_async_engine, async_sessionmaker, AsyncSession
from sqlalchemy import select

from ..core.config import settings
from ..models.user import User
from ..core.security import hash_password


async def main() -> None:
    engine = create_async_engine(settings.database_url, echo=False)
    SessionLocal = async_sessionmaker(bind=engine, expire_on_commit=False, class_=AsyncSession)
    async with SessionLocal() as session:
        email = os.getenv("ADMIN_EMAIL", "admin@example.com")
        password = os.getenv("ADMIN_PASSWORD", "ChangeMe123!")
        res = await session.execute(select(User).where(User.email == email))
        existing = res.scalar_one_or_none()
        if existing:
            print("Admin ya existe:", email)
            return
        user = User(email=email, hashed_password=hash_password(password), role="admin")
        session.add(user)
        await session.commit()
        print("Admin creado:", email)


if __name__ == "__main__":
    asyncio.run(main())