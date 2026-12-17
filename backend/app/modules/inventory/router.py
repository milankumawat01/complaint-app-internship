from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List
from app.core.database import get_db
from app.core.security import require_role, get_current_user
from app.modules.inventory import service, schemas

router = APIRouter(tags=["Inventory"])

# ... (baaki admin routes waise hi rahenge) ...

@router.post("/api/v1/staff/material-requests", response_model=schemas.MaterialRequestResponse)
async def staff_create_material_request(
    data: schemas.MaterialRequestCreate, 
    db: AsyncSession = Depends(get_db), 
    user: dict = Depends(require_role("staff"))
):
    return await service.create_material_request(db, int(user["id"]), data)
