from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List
from datetime import date
from app.core.database import get_db
from app.core.security import require_role, get_current_user
from app.modules.task_assignments import service, schemas

router = APIRouter(tags=["Task Assignments"])

@router.post("/api/v1/admin/task-assignments", response_model=schemas.TaskAssignmentResponse, status_code=status.HTTP_201_CREATED)
async def create_task_assignment(
    data: schemas.TaskAssignmentCreate,
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(require_role("admin"))
):
    return await service.create_task_assignment(db, data)

@router.post("/api/v1/admin/task-assignments/bulk", response_model=List[schemas.TaskAssignmentResponse], status_code=status.HTTP_201_CREATED)
async def bulk_create_task_assignments(
    data: schemas.TaskAssignmentBulkCreate,
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(require_role("admin"))
):
    return await service.bulk_create_task_assignments(db, data)

@router.get("/api/v1/admin/task-assignments")
async def list_task_assignments(
    date_filter: date = Query(None),
    page: int = Query(1, ge=1),
    page_size: int = Query(10, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(require_role("admin"))
):
    return await service.list_task_assignments(db, date_filter, page, page_size)

@router.get("/api/v1/admin/task-assignments/{assignment_id}", response_model=schemas.TaskAssignmentResponse)
async def get_task_assignment_details(
    assignment_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(require_role("admin"))
):
    return await service.get_task_assignment_details(db, assignment_id)

@router.patch("/api/v1/admin/task-assignments/{assignment_id}", response_model=schemas.TaskAssignmentResponse)
async def update_task_assignment(
    assignment_id: int,
    data: schemas.TaskAssignmentUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(require_role("admin"))
):
    return await service.update_task_assignment(db, assignment_id, data)

@router.delete("/api/v1/admin/task-assignments/{assignment_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_task_assignment(
    assignment_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(require_role("admin"))
):
    await service.delete_task_assignment(db, assignment_id)

@router.get("/api/v1/staff/tasks")
async def get_staff_tasks_by_date(
    date_filter: date = Query(None),
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(require_role("staff"))
):
    return await service.get_staff_tasks_by_date(db, int(current_user["id"]), date_filter)

@router.get("/api/v1/staff/tasks/{assignment_id}", response_model=schemas.TaskAssignmentResponse)
async def get_staff_task_details(
    assignment_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(require_role("staff"))
):
    return await service.get_staff_task_details(db, assignment_id, int(current_user["id"]))

@router.get("/api/v1/staff/dashboard/summary")
async def get_staff_dashboard_summary(
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(require_role("staff"))
):
    return await service.get_staff_dashboard_summary(db, int(current_user["id"]), date.today())