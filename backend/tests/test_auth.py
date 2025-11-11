import pytest
from httpx import AsyncClient
from app.main import app
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.core.db import SessionLocal
from app.models.user import User
from app.core.security import hash_password


@pytest.mark.asyncio
async def test_health():
    async with AsyncClient(app=app, base_url="http://test") as ac:
        r = await ac.get("/api/v1/health")
        assert r.status_code == 200
        assert r.json()["status"] == "ok"


@pytest.mark.asyncio
async def test_register_and_login():
    async with AsyncClient(app=app, base_url="http://test") as ac:
        # register
        r = await ac.post("/api/v1/auth/register", json={"email": "u@test.com", "password": "secret"})
        assert r.status_code == 200
        # login
        r2 = await ac.post("/api/v1/auth/login", json={"email": "u@test.com", "password": "secret"})
        assert r2.status_code == 200
        token = r2.json()["token"]
        # use token to list assets (empty)
        r3 = await ac.get("/api/v1/assets/", headers={"Authorization": f"Bearer {token}"})
        assert r3.status_code == 200
        assert isinstance(r3.json(), list)