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

@router.post("/api/v1/admin/inventory/adjust")
async def adjust_stock(data: schemas.StockAdjust, db: AsyncSession = Depends(get_db), user: dict = Depends(require_role("admin"))):
    return await service.adjust_stock(db, data)

@router.get("/api/v1/admin/inventory/low-stock", response_model=List[schemas.LowStockResponse])
async def low_stock(db: AsyncSession = Depends(get_db), user: dict = Depends(require_role("admin"))):
    return await service.get_low_stock_products(db)

@router.get("/api/v1/admin/inventory/issued-history", response_model=List[schemas.IssuedHistoryResponse])
async def issued_history(db: AsyncSession = Depends(get_db), user: dict = Depends(require_role("admin"))):
    return await service.get_issued_history(db)

@router.get("/api/v1/admin/reject-reasons", response_model=List[schemas.RejectReasonResponse])
async def list_reject_reasons(db: AsyncSession = Depends(get_db), user: dict = Depends(require_role("admin"))):
    return await service.list_reject_reasons(db)

@router.post("/api/v1/admin/reject-reasons", response_model=schemas.RejectReasonResponse, status_code=status.HTTP_201_CREATED)
async def create_reject_reason(data: schemas.RejectReasonCreate, db: AsyncSession = Depends(get_db), user: dict = Depends(require_role("admin"))):
    return await service.create_reject_reason(db, data)

@router.delete("/api/v1/admin/reject-reasons/{reason_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_reject_reason(reason_id: int, db: AsyncSession = Depends(get_db), user: dict = Depends(require_role("admin"))):
    await service.delete_reject_reason(db, reason_id)

@router.get("/api/v1/admin/material-requests")
async def list_material_requests(status: str = Query(None), page: int = Query(1, ge=1), page_size: int = Query(10, ge=1, le=100), db: AsyncSession = Depends(get_db), user: dict = Depends(require_role("admin"))):
    return await service.list_material_requests(db, status, page, page_size)

@router.post("/api/v1/admin/material-requests/{request_id}/accept", response_model=schemas.MaterialRequestResponse)
async def accept_material_request(request_id: int, db: AsyncSession = Depends(get_db), user: dict = Depends(require_role("admin"))):
    return await service.accept_material_request(db, request_id)

@router.post("/api/v1/admin/material-requests/{request_id}/reject", response_model=schemas.MaterialRequestResponse)
async def reject_material_request(request_id: int, data: schemas.MaterialReject, db: AsyncSession = Depends(get_db), user: dict = Depends(require_role("admin"))):
    return await service.reject_material_request(db, request_id, data)

@router.post("/api/v1/admin/material-requests/{request_id}/issue", response_model=schemas.MaterialRequestResponse)
async def issue_material(request_id: int, data: schemas.MaterialIssue, db: AsyncSession = Depends(get_db), user: dict = Depends(require_role("admin"))):
    return await service.issue_material(db, request_id, data)

@router.post("/api/v1/staff/material-requests", response_model=schemas.MaterialRequestResponse)
async def staff_create_material_request(data: schemas.MaterialRequestCreate, db: AsyncSession = Depends(get_db), user: dict = Depends(require_role("staff"))):
    return await service.create_material_request(db, int(user["id"]), data)