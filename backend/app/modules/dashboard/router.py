from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db
from app.core.security import require_role
from app.modules.dashboard import service, schemas

router = APIRouter(prefix="/api/v1/admin", tags=["Dashboard & Exports"])

@router.get("/dashboard", response_model=schemas.AdminDashboardResponse)
async def admin_dashboard(
    db: AsyncSession = Depends(get_db),
    user: dict = Depends(require_role("admin"))
):
    return await service.get_admin_dashboard(db)

@router.get("/task-executions/dashboard", response_model=schemas.TaskExecutionDashboardResponse)
async def task_execution_dashboard(
    db: AsyncSession = Depends(get_db),
    user: dict = Depends(require_role("admin"))
):
    return await service.get_task_execution_dashboard(db)

@router.get("/inventory/dashboard", response_model=schemas.InventoryDashboardResponse)
async def inventory_dashboard(
    db: AsyncSession = Depends(get_db),
    user: dict = Depends(require_role("admin"))
):
    return await service.get_inventory_dashboard(db)

@router.get("/exports/complaints")
async def export_complaints(
    db: AsyncSession = Depends(get_db),
    user: dict = Depends(require_role("admin"))
):
    return await service.export_complaints(db)

@router.get("/exports/task-executions")
async def export_task_executions(
    db: AsyncSession = Depends(get_db),
    user: dict = Depends(require_role("admin"))
):
    return await service.export_task_executions(db)

@router.get("/exports/issued-history")
async def export_issued_history(
    db: AsyncSession = Depends(get_db),
    user: dict = Depends(require_role("admin"))
):
    return await service.export_issued_history(db)