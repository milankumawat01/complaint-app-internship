from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List
from app.core.database import get_db
from app.core.security import require_role, get_current_user
from app.modules.inventory import service, schemas

router = APIRouter(tags=["Inventory"])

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
