from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from fastapi import HTTPException
from datetime import datetime
from app.modules.task_executions.models import TaskExecution, TaskImage
from app.modules.task_assignments.models import TaskAssignment

async def start_task(db: AsyncSession, assignment_id: int, staff_id: int):
    result = await db.execute(select(TaskAssignment).where(TaskAssignment.id == assignment_id, TaskAssignment.staff_id == staff_id))
    assignment = result.scalar_one_or_none()
    if not assignment:
        raise HTTPException(status_code=404, detail="Task assignment not found")

    execution = TaskExecution(assignment_id=assignment_id, status="IN_PROGRESS", started_at=datetime.utcnow())
    db.add(execution)
    await db.commit()
    await db.refresh(execution)
    return execution

async def upload_photo(db: AsyncSession, execution_id: int, photo_type: str, file_key: str, lat: float, long: float):
    result = await db.execute(select(TaskExecution).where(TaskExecution.id == execution_id))
    execution = result.scalar_one_or_none()
    if not execution:
        raise HTTPException(status_code=404, detail="Execution not found")

    image = TaskImage(execution_id=execution_id, type=photo_type, file_key=file_key, lat=lat, long=long)
    db.add(image)

    if photo_type == "AFTER":
        import random
        score = random.randint(1, 100)
        execution.ai_score = score
        
        if score >= 80:
            execution.status = "COMPLETED"
            execution.ai_status = "AUTO_COMPLETED"
            execution.completed_at = datetime.utcnow()
        elif score >= 50:
            execution.status = "IN_REVIEW"
            execution.ai_status = "ADMIN_REVIEW"
        else:
            execution.status = "REJECTED"
            execution.ai_status = "NEEDS_REDO"

    await db.commit()
    await db.refresh(image)
    return image
from sqlalchemy import func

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