from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db
from app.core.security import require_role
from app.modules.settings import service, schemas

router = APIRouter(prefix="/api/v1/admin/settings", tags=["Settings"])

@router.get("", response_model=schemas.SettingsResponse)
async def get_settings(db: AsyncSession = Depends(get_db), user: dict = Depends(require_role("admin"))):
    return await service.get_settings(db)

@router.patch("", response_model=schemas.SettingsResponse)
async def update_settings(data: schemas.SettingsUpdate, db: AsyncSession = Depends(get_db), user: dict = Depends(require_role("admin"))):
    return await service.update_settings(db, data)