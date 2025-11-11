# BolsaV4

Proyecto de gestión de carteras y valores con backend FastAPI y frontend React+Vite.

## Stack
- Backend: FastAPI, async SQLAlchemy (asyncpg), Alembic, Docker
- Auth: sesiones efímeras en memoria (tokens inválidos tras reinicio), Argon2
- Integración: Finnhub (`FINNHUB_API_KEY`)
- Seguridad: OWASP Top 10 (CORS, validación, rate-limiting, cabeceras seguras básicas)
- Job Queue: Celery + Redis (opcional) para importación de cotizaciones y procesado de Excel
- DB: PostgreSQL (users, assets, quotes, portfolios, operations, results)
- Frontend: React + Vite + TypeScript + Tailwind + Handsontable
- Herramientas: pytest, ruff, black

## Estructura
```
BolsaV4/
  backend/
    app/
    alembic/
    alembic.ini
    requirements.txt
    pytest.ini
    tests/
  frontend/
    src/
    index.html
    package.json
    vite.config.ts
    tsconfig.json
    tailwind.config.js
    postcss.config.js
  docker-compose.yml
  install.sh
  .env.example
  .github/workflows/ci.yml
```

## Desarrollo rápido
1. Copiar `.env.example` a `.env` y completar valores.
2. Ejecutar `./install.sh` y confirmar cada paso.
3. Backend en `http://localhost:8000`, Frontend en `http://localhost:5173`.

## Autenticación
- Login devuelve un token Bearer.
- El token se guarda sólo en memoria del navegador (estado de React), nunca en `localStorage`.
- Al recargar, el usuario vuelve a iniciar sesión.
- Logout invalida el token del lado del servidor (in-memory store).

## Seguridad
- CORS estricto (configurable vía `ALLOWED_ORIGINS`).
- Rate-limiting con configuración por defecto `RATE_LIMIT_DEFAULT`.
- Validaciones con Pydantic (tipos estrictos).
- Cabeceras seguras básicas añadidas.

## Integración con Finnhub
Configurar `FINNHUB_API_KEY` en `.env`. Endpoints y tareas permiten importar cotizaciones históricas y últimas.

## Job Queue
- Celery + Redis (opcional). Si activas `redis` y `worker` en `docker-compose.yml`, podrás encolar importaciones y procesar Excel.

## Limitaciones
- Sesiones en memoria: los tokens se invalidan al reiniciar el backend. Para escalar, sustituir por Redis (session store) y balancear workers.
- Celery: los tasks usan acceso async a BD; para cargas grandes, considera particionar por símbolo y programar ventanas horarias.

## Cómo escalar
- Añadir un store de sesiones en Redis con expiración.
- Usar múltiples workers Celery y un scheduler para tareas periódicas.
- Activar TLS/HTTPS en el reverse proxy y aplicar Secure Headers más estrictas.
- Configurar supervisión (Prometheus/Grafana) y trazas (OpenTelemetry).

## CI
- Workflow GitHub Actions instala dependencias, corre `pytest` del backend, y compila el frontend.

## Push al repo
Este proyecto está listo para subir. Crea el repo `Mlocoes/BolsaV4` en GitHub y:
```
git init
git add .
git commit -m "BolsaV4 initial implementation"
git branch -M main
git remote add origin https://github.com/Mlocoes/BolsaV4.git
git push -u origin main
```