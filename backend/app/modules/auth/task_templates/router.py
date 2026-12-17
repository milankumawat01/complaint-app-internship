from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db
from app.core.security import require_role
from app.modules.task_templates import service, schemas

router = APIRouter(prefix="/api/v1/admin/task-templates", tags=["Task Templates"])

@router.post("", response_model=schemas.TaskTemplateResponse, status_code=status.HTTP_201_CREATED)
async def create_task_template(data: schemas.TaskTemplateCreate, db: AsyncSession = Depends(get_db), user: dict = Depends(require_role("admin"))):
    return await service.create_task_template(db, data)

@router.get("", response_model=schemas.PaginatedTaskTemplatesResponse)
async def list_task_templates(area_type: str = Query(None), page: int = Query(1, ge=1), page_size: int = Query(10, ge=1, le=100), db: AsyncSession = Depends(get_db), user: dict = Depends(require_role("admin"))):
    return await service.list_task_templates(db, area_type, page, page_size)

@router.get("/{template_id}", response_model=schemas.TaskTemplateResponse)
async def get_task_template(template_id: int, db: AsyncSession = Depends(get_db), user: dict = Depends(require_role("admin"))):
    return await service.get_task_template(db, template_id)

@router.patch("/{template_id}", response_model=schemas.TaskTemplateResponse)
async def update_task_template(template_id: int, data: schemas.TaskTemplateUpdate, db: AsyncSession = Depends(get_db), user: dict = Depends(require_role("admin"))):
    return await service.update_task_template(db, template_id, data)

@router.patch("/{template_id}/status", response_model=schemas.TaskTemplateResponse)
async def update_task_template_status(template_id: int, data: schemas.TaskTemplateStatusUpdate, db: AsyncSession = Depends(get_db), user: dict = Depends(require_role("admin"))):
    return await service.update_task_template_status(db, template_id, data.is_active)

@router.delete("/{template_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_task_template(template_id: int, db: AsyncSession = Depends(get_db), user: dict = Depends(require_role("admin"))):
    await service.delete_task_template(db, template_id)