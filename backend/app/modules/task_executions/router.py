from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db
from app.core.security import require_role
from app.modules.task_executions import service, schemas

router = APIRouter(tags=["Task Executions"])

@router.get("/api/v1/admin/task-executions/dashboard", response_model=schemas.TaskExecutionDashboardResponse)
async def task_execution_dashboard(
    db: AsyncSession = Depends(get_db),
    user: dict = Depends(require_role("admin"))
):
    return await service.get_task_execution_dashboard(db)

@router.post("/api/v1/staff/tasks/{assignment_id}/start", response_model=schemas.TaskExecutionResponse)
async def start_task(
    assignment_id: int,
    db: AsyncSession = Depends(get_db),
    user: dict = Depends(require_role("staff"))
):
    return await service.start_task(db, assignment_id, int(user["id"]))

@router.post("/api/v1/staff/tasks/executions/{execution_id}/photo", response_model=schemas.ImageUploadResponse)
async def upload_photo(
    execution_id: int,
    photo_type: str,
    file_key: str,
    lat: float,
    long: float,
    db: AsyncSession = Depends(get_db),
    user: dict = Depends(require_role("staff"))
):
    return await service.upload_photo(db, execution_id, photo_type, file_key, lat, long)

@router.get("/api/v1/admin/task-executions")
async def list_executions(
    page: int = Query(1, ge=1),
    page_size: int = Query(10, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
    user: dict = Depends(require_role("admin"))
):
    return await service.list_executions(db, page, page_size)

@router.get("/api/v1/admin/task-executions/detail/{execution_id}", response_model=schemas.TaskExecutionResponse)
async def get_execution_details(
    execution_id: int,
    db: AsyncSession = Depends(get_db),
    user: dict = Depends(require_role("admin"))
):
    return await service.get_execution_details(db, execution_id)

@router.post("/api/v1/admin/task-executions/{execution_id}/approve", response_model=schemas.TaskExecutionResponse)
async def approve_execution(
    execution_id: int,
    db: AsyncSession = Depends(get_db),
    user: dict = Depends(require_role("admin"))
):
    return await service.approve_execution(db, execution_id)

@router.post("/api/v1/admin/task-executions/{execution_id}/reopen", response_model=schemas.TaskExecutionResponse)
async def reopen_execution(
    execution_id: int,
    db: AsyncSession = Depends(get_db),
    user: dict = Depends(require_role("admin"))
):
    return await service.reopen_execution(db, execution_id)

@router.post("/api/v1/admin/task-executions/{execution_id}/rescore", response_model=schemas.TaskExecutionResponse)
async def rescore_execution(
    execution_id: int,
    db: AsyncSession = Depends(get_db),
    user: dict = Depends(require_role("admin"))
):
    return await service.rescore_execution(db, execution_id)