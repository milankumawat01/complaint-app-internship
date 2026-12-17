from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db
from app.core.security import require_role
from app.modules.task_executions import service, schemas

router = APIRouter(tags=["Task Executions"])

@router.post("/api/v1/staff/tasks/{assignment_id}/start", response_model=schemas.TaskExecutionResponse)
async def start_task(assignment_id: int, db: AsyncSession = Depends(get_db), user: dict = Depends(require_role("staff"))):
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