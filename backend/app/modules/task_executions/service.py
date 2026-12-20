from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from fastapi import HTTPException
from datetime import datetime
from app.modules.task_executions.models import TaskExecution, TaskImage
from app.modules.task_assignments.models import TaskAssignment

async def start_task(db: AsyncSession, assignment_id: int, staff_id: int):
    result = await db.execute(
        select(TaskAssignment).where(
            TaskAssignment.id == assignment_id,
            TaskAssignment.staff_id == staff_id
        )
    )
    assignment = result.scalar_one_or_none()
    if not assignment:
        raise HTTPException(status_code=404, detail="Task assignment not found")

    execution = TaskExecution(
        assignment_id=assignment_id,
        status="IN_PROGRESS",
        started_at=datetime.utcnow()
    )
    db.add(execution)
    await db.commit()
    await db.refresh(execution)
    return execution

async def upload_photo(
    db: AsyncSession,
    execution_id: int,
    photo_type: str,
    file_key: str,
    lat: float,
    long: float
):
    result = await db.execute(select(TaskExecution).where(TaskExecution.id == execution_id))
    execution = result.scalar_one_or_none()
    if not execution:
        raise HTTPException(status_code=404, detail="Execution not found")

    image = TaskImage(
        execution_id=execution_id,
        type=photo_type,
        file_key=file_key,
        lat=lat,
        long=long
    )
    db.add(image)

    if photo_type == "AFTER":
        import random
        score = random.randint(1, 100)
        execution.ai_score = score
        if score >= 80:
            execution.status = "COMPLETED"
            execution.completed_at = datetime.utcnow()
        elif score >= 50:
            execution.status = "IN_REVIEW"
        else:
            execution.status = "REJECTED"

    await db.commit()
    await db.refresh(image)
    return image

async def list_executions(db: AsyncSession, page: int = 1, page_size: int = 10):
    from app.core.pagination import paginate
    return await paginate(db=db, model=TaskExecution, page=page, page_size=page_size)

async def get_execution_details(db: AsyncSession, execution_id: int):
    result = await db.execute(select(TaskExecution).where(TaskExecution.id == execution_id))
    execution = result.scalar_one_or_none()
    if not execution:
        raise HTTPException(status_code=404, detail="Execution not found")
    return execution

async def approve_execution(db: AsyncSession, execution_id: int):
    execution = await get_execution_details(db, execution_id)
    execution.status = "COMPLETED"
    execution.completed_at = datetime.utcnow()
    await db.commit()
    await db.refresh(execution)
    return execution

async def reopen_execution(db: AsyncSession, execution_id: int):
    execution = await get_execution_details(db, execution_id)
    execution.status = "IN_PROGRESS"
    execution.completed_at = None
    await db.commit()
    await db.refresh(execution)
    return execution

async def rescore_execution(db: AsyncSession, execution_id: int):
    execution = await get_execution_details(db, execution_id)
    import random
    execution.ai_score = random.randint(1, 100)
    await db.commit()
    await db.refresh(execution)
    return execution

async def get_task_execution_dashboard(db: AsyncSession):
    total = await db.execute(select(func.count(TaskExecution.id)))
    completed = await db.execute(
        select(func.count(TaskExecution.id)).where(TaskExecution.status == "COMPLETED")
    )
    in_review = await db.execute(
        select(func.count(TaskExecution.id)).where(TaskExecution.status == "IN_REVIEW")
    )
    rejected = await db.execute(
        select(func.count(TaskExecution.id)).where(TaskExecution.status == "REJECTED")
    )
    avg_score = await db.execute(select(func.avg(TaskExecution.ai_score)))
    return {
        "total": total.scalar() or 0,
        "completed": completed.scalar() or 0,
        "in_review": in_review.scalar() or 0,
        "rejected": rejected.scalar() or 0,
        "average_score": round(avg_score.scalar() or 0.0, 2),
    }