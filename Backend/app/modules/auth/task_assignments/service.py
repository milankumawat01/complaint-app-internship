from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from fastapi import HTTPException
from datetime import date
from app.modules.task_assignments.models import TaskAssignment
from app.modules.task_assignments.schemas import TaskAssignmentCreate, TaskAssignmentBulkCreate, TaskAssignmentUpdate
from backend.app.core.pagination import paginate

async def create_task_assignment(db: AsyncSession, data: TaskAssignmentCreate):
    existing = await db.execute(
        select(TaskAssignment).where(
            TaskAssignment.staff_id == data.staff_id,
            TaskAssignment.location_id == data.location_id,
            TaskAssignment.sub_location_id == data.sub_location_id,
            TaskAssignment.slot_id == data.slot_id,
            TaskAssignment.date == data.date
        )
    )
    if existing.scalar_one_or_none():
        raise HTTPException(status_code=409, detail="Task already assigned")

    from app.modules.locations.models import SubLocation
    sub_check = await db.execute(select(SubLocation).where(SubLocation.id == data.sub_location_id))
    sub = sub_check.scalar_one_or_none()
    if not sub or sub.location_id != data.location_id:
        raise HTTPException(status_code=400, detail="Sub-location does not belong to location")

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
    query = select(TaskAssignment).where(TaskAssignment.staff_id == staff_id)
    if task_date:
        query = query.where(TaskAssignment.date == task_date)
    result = await db.execute(query)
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
    total = await db.execute(select(func.count(TaskAssignment.id)).where(TaskAssignment.staff_id == staff_id, TaskAssignment.date == today))
    pending = await db.execute(select(func.count(TaskAssignment.id)).where(TaskAssignment.staff_id == staff_id, TaskAssignment.date == today, TaskAssignment.status == "PENDING"))
    in_progress = await db.execute(select(func.count(TaskAssignment.id)).where(TaskAssignment.staff_id == staff_id, TaskAssignment.date == today, TaskAssignment.status == "IN_PROGRESS"))
    done = await db.execute(select(func.count(TaskAssignment.id)).where(TaskAssignment.staff_id == staff_id, TaskAssignment.date == today, TaskAssignment.status == "COMPLETED"))
    return {
        "total": total.scalar(),
        "pending": pending.scalar(),
        "in_progress": in_progress.scalar(),
        "done": done.scalar()
    }