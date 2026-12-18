# Complaint App Backend

FastAPI + PostgreSQL + SQLAlchemy 2.0 + Alembic backend for complaint, cleaning and store management.

## Stack
- Python 3.12
- FastAPI, Pydantic v2
- PostgreSQL 16
- SQLAlchemy 2.0 async + asyncpg
- Alembic
- JWT auth (bcrypt for passwords/OTPs)
- pytest

## Modules
1. Auth — admin password login, staff/resident OTP login
2. Admin users & settings
3. Staff & professions
4. Locations & time slots
5. Complaints
6. Task templates & assignments
7. Task execution, photos & AI scoring
8. Inventory & material requests
9. Notifications & banners
10. Dashboards & exports
11. Forms, contact, files, health

## Setup
cp .env.example .env
docker compose up -d db
python -m alembic upgrade head
python -m uvicorn app.main:app --reload --port 8000

## Environment Variables
DATABASE_URL=postgresql+asyncpg://postgres:postgres@127.0.0.1:5432/complaint_app
SECRET_KEY=change-me
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=1440

## Docs
Open http://localhost:8000/docs

## Health
GET /health
GET /api/v1/public/health

## Public Endpoints
- POST /api/v1/public/complaints
- GET /api/v1/public/complaint-types
- GET /api/v1/public/complaints/track
- POST /api/v1/public/contact
- POST /api/v1/auth/admin/login
- POST /api/v1/auth/staff/otp/send
- POST /api/v1/auth/resident/otp/send
- POST /api/v1/auth/otp/verify

## Auth
- Admin: POST /api/v1/auth/admin/login
- Staff: OTP send → verify
- Resident: OTP send → verify
- Protected routes need `Authorization: Bearer <token>`

## Tests
python -m pytest tests/ -v

## Postman
Import `complaint-app.postman_collection.json` and set `base_url=http://localhost:8000`.

## Migrations
python -m alembic revision --autogenerate -m "message"
python -m alembic upgrade head

## Staging
docker build -t complaint-api .
docker run -p 8000:8000 --env-file .env complaint-api

## Production
docker compose up --build -d