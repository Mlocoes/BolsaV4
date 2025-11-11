#!/usr/bin/env bash
set -euo pipefail

echo "BolsaV4 installer"

read -p "¿Generar .env desde .env.example? [y/N] " ans
if [[ ${ans:-N} =~ ^[Yy]$ ]]; then
  if [[ -f .env ]]; then
    echo ".env ya existe, saltando"
  else
    cp .env.example .env
    echo "Edita .env para configurar claves y origenes permitidos"
  fi
fi

read -p "¿Construir imágenes y levantar servicios con docker-compose? [y/N] " ans2
if [[ ${ans2:-N} =~ ^[Yy]$ ]]; then
  docker compose up -d --build db backend
fi

read -p "¿Ejecutar migraciones Alembic? [y/N] " ans3
if [[ ${ans3:-N} =~ ^[Yy]$ ]]; then
  docker compose exec backend alembic upgrade head
fi

read -p "¿Crear usuario admin (usa ADMIN_EMAIL/ADMIN_PASSWORD del .env)? [y/N] " ans4
if [[ ${ans4:-N} =~ ^[Yy]$ ]]; then
  docker compose exec backend python <<'PY'
import os
import asyncio
from sqlalchemy.ext.asyncio import create_async_engine, async_sessionmaker, AsyncSession
from sqlalchemy import select
from app.core.security import hash_password
from app.models.user import User

database_url = os.getenv("DATABASE_URL")
engine = create_async_engine(database_url, echo=False)
SessionLocal = async_sessionmaker(bind=engine, expire_on_commit=False, class_=AsyncSession)

async def main():
    async with SessionLocal() as session:
        email = os.getenv("ADMIN_EMAIL", "admin@example.com")
        password = os.getenv("ADMIN_PASSWORD", "ChangeMe123!")
        res = await session.execute(select(User).where(User.email == email))
        if res.scalar_one_or_none():
            print("Admin ya existe")
            return
        user = User(email=email, hashed_password=hash_password(password), role="admin")
        session.add(user)
        await session.commit()
        print("Admin creado:", email)

asyncio.run(main())
PY
fi

read -p "¿Levantar frontend? [y/N] " ans5
if [[ ${ans5:-N} =~ ^[Yy]$ ]]; then
  docker compose up -d frontend
fi

echo "Listo. Backend en http://localhost:8000, Frontend en http://localhost:5173"