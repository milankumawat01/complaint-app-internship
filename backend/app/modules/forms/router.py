from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List
from app.core.database import get_db
from app.core.security import require_role
from app.modules.forms import service, schemas

router = APIRouter(prefix="/api/v1/admin/forms", tags=["Forms"])

@router.get("", response_model=List[schemas.FormResponse])
async def list_forms(db: AsyncSession = Depends(get_db), user: dict = Depends(require_role("admin"))):
    return await service.list_forms(db)

@router.post("", response_model=schemas.FormResponse, status_code=status.HTTP_201_CREATED)
async def create_form(data: schemas.FormCreate, db: AsyncSession = Depends(get_db), user: dict = Depends(require_role("admin"))):
    return await service.create_form(db, data)

@router.get("/{form_id}", response_model=schemas.FormResponse)
async def get_form_details(form_id: int, db: AsyncSession = Depends(get_db), user: dict = Depends(require_role("admin"))):
    return await service.get_form_details(db, form_id)

@router.patch("/{form_id}", response_model=schemas.FormResponse)
async def update_form(form_id: int, data: schemas.FormUpdate, db: AsyncSession = Depends(get_db), user: dict = Depends(require_role("admin"))):
    return await service.update_form(db, form_id, data)

@router.delete("/{form_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_form(form_id: int, db: AsyncSession = Depends(get_db), user: dict = Depends(require_role("admin"))):
    await service.delete_form(db, form_id)
