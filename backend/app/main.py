from fastapi import FastAPI
from fastapi.responses import JSONResponse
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

app = FastAPI(title="Complaint App API", version="1.0.0")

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

@app.get("/health")
async def health():
<<<<<<< HEAD
    return {"status": "ok"}
=======
    return {"status": "ok"}
<<<<<<< HEAD
from app.modules.task_executions.router import router as task_executions_router
app.include_router(task_executions_router)
=======
from app.modules.task_templates.router import router as task_templates_router

app.include_router(task_templates_router)
from app.modules.task_assignments.router import router as task_assignments_router
app.include_router(task_assignments_router)
>>>>>>> 495367596994c20c504bed53b6c8a31fa25827af
from app.modules.ai_score_rules.router import router as ai_score_rules_router
app.include_router(ai_score_rules_router)
from app.modules.inventory.router import router as inventory_router
app.include_router(inventory_router)
from app.modules.notifications.router import router as notifications_router
app.include_router(notifications_router)
from app.modules.dashboard.router import router as dashboard_router
app.include_router(dashboard_router)
>>>>>>> f28f254ae1c715d79b989719a0fac110eb526457
