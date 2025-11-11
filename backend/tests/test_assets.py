import pytest
from httpx import AsyncClient
from app.main import app


@pytest.mark.asyncio
async def test_asset_crud_flow():
    async with AsyncClient(app=app, base_url="http://test") as ac:
        # register & login
        await ac.post("/api/v1/auth/register", json={"email": "a@test.com", "password": "secret"})
        r2 = await ac.post("/api/v1/auth/login", json={"email": "a@test.com", "password": "secret"})
        token = r2.json()["token"]
        # create asset
        r3 = await ac.post("/api/v1/assets/", json={"symbol": "AAPL", "name": "Apple", "currency": "USD"}, headers={"Authorization": f"Bearer {token}"})
        assert r3.status_code == 200
        # list assets
        r4 = await ac.get("/api/v1/assets/", headers={"Authorization": f"Bearer {token}"})
        assert any(a["symbol"] == "AAPL" for a in r4.json())