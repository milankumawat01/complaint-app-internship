from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from fastapi import HTTPException
from app.modules.task_templates.models import TaskTemplate
from app.modules.task_templates.schemas import TaskTemplateCreate, TaskTemplateUpdate
from backend.app.core.pagination import paginate

async def create_task_template(db: AsyncSession, data: TaskTemplateCreate):
    new_t = TaskTemplate(**data.model_dump())
    db.add(new_t)
    await db.commit()
    await db.refresh(new_t)
    return new_t

async def list_task_templates(db: AsyncSession, area_type: str = None, page: int = 1, page_size: int = 10):
    query = select(TaskTemplate)
    if area_type:
        query = query.where(TaskTemplate.area_type == area_type)
    return await paginate(db=db, model=TaskTemplate, page=page, page_size=page_size)

async def get_task_template(db: AsyncSession, template_id: int):
    result = await db.execute(select(TaskTemplate).where(TaskTemplate.id == template_id))
    t = result.scalar_one_or_none()
    if not t:
        raise HTTPException(status_code=404, detail="Task template not found")
    return t

async def update_task_template(db: AsyncSession, template_id: int, data: TaskTemplateUpdate):
    t = await get_task_template(db, template_id)
    update_data = data.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(t, key, value)
    await db.commit()
    await db.refresh(t)
    return t

async def update_task_template_status(db: AsyncSession, template_id: int, is_active: bool):
    t = await get_task_template(db, template_id)
    t.is_active = is_active
    await db.commit()
    await db.refresh(t)
    return t

async def delete_task_template(db: AsyncSession, template_id: int):
    from app.modules.task_assignments.models import TaskAssignment
    result = await db.execute(select(TaskAssignment).where(TaskAssignment.template_id == template_id))
    if result.scalars().first():
        raise HTTPException(status_code=409, detail="Template is in use")
    t = await get_task_template(db, template_id)
    await db.delete(t)
    await db.commit()
    return {"message": "Task template deleted"}