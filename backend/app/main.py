from fastapi import FastAPI, Depends, HTTPException, Request
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from app.core.security import get_current_user

from app.modules.auth.router import router as auth_router
from app.modules.admin.router import router as admin_router
from app.modules.staff.router import router as staff_router
from app.modules.locations.router import router as locations_router
from app.modules.complaints.router import router as complaints_router
from app.modules.task_templates.router import router as task_templates_router
from app.modules.task_assignments.router import router as task_assignments_router
from app.modules.task_executions.router import router as task_executions_router
from app.modules.ai_score_rules.router import router as ai_score_rules_router
from app.modules.inventory.router import router as inventory_router
from app.modules.notifications.router import router as notifications_router
from app.modules.dashboard.router import router as dashboard_router
from app.modules.forms.router import router as forms_router
from app.modules.settings.router import router as settings_router

app = FastAPI(title="Complaint App API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

PUBLIC_PREFIXES = (
    "/health",
    "/api/v1/public",
    "/api/v1/auth",
    "/docs",
    "/openapi.json",
    "/redoc",
)

@app.middleware("http")
async def route_auth_guard(request: Request, call_next):
    path = request.url.path
    if any(path.startswith(p) for p in PUBLIC_PREFIXES):
        return await call_next(request)
    auth = request.headers.get("Authorization", "")
    if not auth.startswith("Bearer "):
        return JSONResponse(status_code=401, content={"detail": "Not authenticated"})
    return await call_next(request)

@app.exception_handler(Exception)
async def global_exception_handler(request, exc):
    return JSONResponse(status_code=500, content={"detail": "Internal Server Error"})

app.include_router(auth_router)
app.include_router(admin_router)
app.include_router(staff_router)
app.include_router(locations_router)
app.include_router(complaints_router)
app.include_router(task_templates_router)
app.include_router(task_assignments_router)
app.include_router(task_executions_router)
app.include_router(ai_score_rules_router)
app.include_router(inventory_router)
app.include_router(notifications_router)
app.include_router(dashboard_router)
app.include_router(forms_router)
app.include_router(settings_router)

@app.get("/health")
async def health():
    return {"status": "ok"}

@app.get("/api/v1/public/health")
async def health_v1():
    return {"status": "ok"}