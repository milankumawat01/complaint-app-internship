from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db
from app.core.security import require_role, get_current_user
from app.modules.inventory import service, schemas

router = APIRouter(tags=["Inventory"])

@router.post("/api/v1/admin/products", response_model=schemas.ProductResponse)
async def create_product(data: schemas.ProductCreate, db: AsyncSession = Depends(get_db), user: dict = Depends(require_role("admin"))):
    return await service.create_product(db, data)

@router.post("/api/v1/admin/inventory/add")
async def add_stock(product_id: int, qty: float, note: str = None, db: AsyncSession = Depends(get_db), user: dict = Depends(require_role("admin"))):
    return await service.add_stock(db, product_id, qty, note)

@router.post("/api/v1/staff/material-requests", response_model=schemas.MaterialRequestResponse)
async def create_material_request(data: schemas.MaterialRequestCreate, db: AsyncSession = Depends(get_db), user: dict = Depends(get_current_user)):
    return await service.create_material_request(db, int(user["id"]), data)

@router.post("/api/v1/admin/material-requests/{request_id}/issue", response_model=schemas.MaterialRequestResponse)
async def issue_material(request_id: int, data: schemas.MaterialIssue, db: AsyncSession = Depends(get_db), user: dict = Depends(require_role("admin"))):
    return await service.issue_material(db, request_id, data)