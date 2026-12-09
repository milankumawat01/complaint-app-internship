from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List
from app.core.database import get_db
from app.core.security import require_role
from app.modules.inventory import service, schemas

router = APIRouter(tags=["Inventory"])

@router.post("/api/v1/admin/units", response_model=schemas.UnitResponse, status_code=status.HTTP_201_CREATED)
async def create_unit(data: schemas.UnitCreate, db: AsyncSession = Depends(get_db), user: dict = Depends(require_role("admin"))):
    return await service.create_unit(db, data)

@router.get("/api/v1/admin/units", response_model=List[schemas.UnitResponse])
async def list_units(db: AsyncSession = Depends(get_db), user: dict = Depends(require_role("admin"))):
    return await service.list_units(db)

@router.patch("/api/v1/admin/units/{unit_id}", response_model=schemas.UnitResponse)
async def update_unit(unit_id: int, data: schemas.UnitUpdate, db: AsyncSession = Depends(get_db), user: dict = Depends(require_role("admin"))):
    return await service.update_unit(db, unit_id, data)

@router.delete("/api/v1/admin/units/{unit_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_unit(unit_id: int, db: AsyncSession = Depends(get_db), user: dict = Depends(require_role("admin"))):
    await service.delete_unit(db, unit_id)

@router.post("/api/v1/admin/products", response_model=schemas.ProductResponse, status_code=status.HTTP_201_CREATED)
async def create_product(data: schemas.ProductCreate, db: AsyncSession = Depends(get_db), user: dict = Depends(require_role("admin"))):
    return await service.create_product(db, data)

@router.get("/api/v1/admin/products", response_model=schemas.PaginatedProductsResponse)
async def list_products(page: int = Query(1, ge=1), page_size: int = Query(10, ge=1, le=100), db: AsyncSession = Depends(get_db), user: dict = Depends(require_role("admin"))):
    return await service.list_products(db, page, page_size)

@router.get("/api/v1/admin/products/{product_id}", response_model=schemas.ProductResponse)
async def get_product_details(product_id: int, db: AsyncSession = Depends(get_db), user: dict = Depends(require_role("admin"))):
    return await service.get_product_details(db, product_id)

@router.patch("/api/v1/admin/products/{product_id}", response_model=schemas.ProductResponse)
async def update_product(product_id: int, data: schemas.ProductUpdate, db: AsyncSession = Depends(get_db), user: dict = Depends(require_role("admin"))):
    return await service.update_product(db, product_id, data)

@router.delete("/api/v1/admin/products/{product_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_product(product_id: int, db: AsyncSession = Depends(get_db), user: dict = Depends(require_role("admin"))):
    await service.delete_product(db, product_id)
@router.post("/api/v1/admin/products/{product_id}/image", response_model=schemas.ProductResponse)
async def upload_product_image(product_id: int, file_key: str, db: AsyncSession = Depends(get_db), user: dict = Depends(require_role("admin"))):
    return await service.upload_product_image(db, product_id, file_key)
