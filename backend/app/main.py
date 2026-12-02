from fastapi import FastAPI
from app.core.database import engine, Base
from app.modules.auth.router import router as  auth_router 

app = FastAPI(title="Complaint App API", version="1.0.0")

app.include_router(auth_router) 

@app.get("/health")
async def health():
    return {"status": "ok"}
from app.modules.admin.router import router as admin_router

app.include_router(admin_router)
from app.modules.complaints.router import router as complaint_router
app.include_router(complaint_router)
app.include_router(location_router)
from app.modules.staff.router import router as staff_router
from app.modules.locations.router import router as location_router
app.include_router(staff_router)
app.include_router(location_router)
