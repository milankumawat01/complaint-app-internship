from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from fastapi import HTTPException
from datetime import date
from app.modules.task_assignments.models import TaskAssignment
from app.modules.task_assignments.schemas import TaskAssignmentCreate, TaskAssignmentBulkCreate, TaskAssignmentUpdate
from backend.app.core.pagination import paginate

async def create_task_assignment(db: AsyncSession, data: TaskAssignmentCreate):
    new_assignment = TaskAssignment(**data.model_dump())
    db.add(new_assignment)
    await db.commit()
    await db.refresh(new_assignment)
    return new_assignment

async def bulk_create_task_assignments(db: AsyncSession, data: TaskAssignmentBulkCreate):
    new_assignments = []
    for item in data.assignments:
        new_assignment = TaskAssignment(**item.model_dump())
        db.add(new_assignment)
        new_assignments.append(new_assignment)
    await db.commit()
    for item in new_assignments:
        await db.refresh(item)
    return new_assignments

async def list_task_assignments(db: AsyncSession, date_filter: date = None, page: int = 1, page_size: int = 10):
    query = select(TaskAssignment)
    if date_filter:
        query = query.where(TaskAssignment.date == date_filter)
    return await paginate(db=db, model=TaskAssignment, page=page, page_size=page_size)

async def get_task_assignment_details(db: AsyncSession, assignment_id: int):
    result = await db.execute(select(TaskAssignment).where(TaskAssignment.id == assignment_id))
    assignment = result.scalar_one_or_none()
    if not assignment:
        raise HTTPException(status_code=404, detail="Task assignment not found")
    return assignment

async def update_task_assignment(db: AsyncSession, assignment_id: int, data: TaskAssignmentUpdate):
    assignment = await get_task_assignment_details(db, assignment_id)
    update_data = data.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(assignment, key, value)
    await db.commit()
    await db.refresh(assignment)
    return assignment

async def delete_task_assignment(db: AsyncSession, assignment_id: int):
    assignment = await get_task_assignment_details(db, assignment_id)
    await db.delete(assignment)
    await db.commit()
    return {"message": "Task assignment deleted"}

async def get_staff_tasks_by_date(db: AsyncSession, staff_id: int, task_date: date):
    result = await db.execute(
        select(TaskAssignment).where(
            TaskAssignment.staff_id == staff_id,
            TaskAssignment.date == task_date
        )
    )
    return result.scalars().all()

async def get_staff_task_details(db: AsyncSession, assignment_id: int, staff_id: int):
    result = await db.execute(
        select(TaskAssignment).where(
            TaskAssignment.id == assignment_id,
            TaskAssignment.staff_id == staff_id
        )
    )
    assignment = result.scalar_one_or_none()
    if not assignment:
        raise HTTPException(status_code=404, detail="Task not found")
    return assignment

async def get_staff_dashboard_summary(db: AsyncSession, staff_id: int, today: date):
    total_today = await db.execute(
        select(func.count(TaskAssignment.id)).where(
            TaskAssignment.staff_id == staff_id,
            TaskAssignment.date == today
        )
    )
    completed_today = await db.execute(
        select(func.count(TaskAssignment.id)).where(
            TaskAssignment.staff_id == staff_id,
            TaskAssignment.date == today,
            TaskAssignment.status == "COMPLETED"
        )
    )
    return {
        "total_tasks_today": total_today.scalar(),
        "completed_tasks_today": completed_today.scalar()
      }
