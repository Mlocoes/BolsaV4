from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from slowapi.middleware import SlowAPIMiddleware
from starlette.middleware.trustedhost import TrustedHostMiddleware
from starlette.middleware.sessions import SessionMiddleware
from .core.config import settings
from .routes.auth import router as auth_router
from .routes.assets import router as assets_router
from .routes.portfolios import router as portfolios_router
from .routes.operations import router as operations_router
from .routes.results import router as results_router
from .routes.data_import import router as import_router
from .core.rate_limit import limiter
from .core.security_headers import SecurityHeadersMiddleware


app = FastAPI(title="BolsaV4 API", version="1.0.0")

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins,
    allow_credentials=False,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["*"],
)

# Rate limiting
app.state.limiter = limiter
app.add_middleware(SlowAPIMiddleware)
app.add_middleware(SecurityHeadersMiddleware)

# Trusted hosts (basic defense)
app.add_middleware(TrustedHostMiddleware, allowed_hosts=["*"])  # ajustar en producción

# Session middleware (not used for persistent auth; here for minimal CSRF space)
app.add_middleware(SessionMiddleware, secret_key="change-me")

@app.get("/api/v1/health")
async def health():
    return {"status": "ok"}

app.include_router(auth_router)
app.include_router(assets_router)
app.include_router(portfolios_router)
app.include_router(operations_router)
app.include_router(results_router)
app.include_router(import_router)