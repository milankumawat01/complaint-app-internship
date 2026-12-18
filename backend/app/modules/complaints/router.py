from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List
from app.core.database import get_db
from app.core.security import require_role, get_current_user
from app.modules.complaints import service, schemas

router = APIRouter(prefix="/api/v1", tags=["Complaints"])

@router.post("/public/complaints", response_model=schemas.ComplaintResponse)
async def public_submit_complaint(data: schemas.ComplaintCreate, db: AsyncSession = Depends(get_db)):
    return await service.create_complaint(db, data)

@router.get("/public/complaint-types", response_model=List[schemas.ComplaintTypeResponse])
async def public_list_complaint_types(db: AsyncSession = Depends(get_db)):
    return await service.get_all_complaint_types(db)

@router.get("/public/complaints/track", response_model=schemas.TrackComplaintResponse)
async def track_complaint(number: int, db: AsyncSession = Depends(get_db)):
    return await service.track_complaint(db, number)

@router.post("/resident/complaints", response_model=schemas.ComplaintResponse)
async def resident_submit_complaint(data: schemas.ComplaintCreate, db: AsyncSession = Depends(get_db), current_user: dict = Depends(require_role("resident"))):
    return await service.resident_submit_complaint(db, data, int(current_user["id"]))

@router.get("/resident/complaints", response_model=List[schemas.ComplaintResponse])
async def get_my_complaints(page: int = Query(1, ge=1), page_size: int = Query(10, ge=1), db: AsyncSession = Depends(get_db), current_user: dict = Depends(require_role("resident"))):
    return await service.get_my_complaints(db, int(current_user["id"]), page, page_size)

@router.get("/resident/complaints/{complaint_id}", response_model=schemas.ComplaintDetailsResponse)
async def get_my_complaint_details(complaint_id: int, db: AsyncSession = Depends(get_db), current_user: dict = Depends(require_role("resident"))):
    return await service.get_my_complaint_details(db, complaint_id)

@router.post("/resident/complaints/{complaint_id}/rating", response_model=schemas.ComplaintResponse)
async def rate_complaint(complaint_id: int, rating: int, db: AsyncSession = Depends(get_db), current_user: dict = Depends(require_role("resident"))):
    return await service.rate_complaint(db, complaint_id, rating)

@router.get("/admin/complaint-types", response_model=List[schemas.ComplaintTypeResponse])
async def admin_list_complaint_types(db: AsyncSession = Depends(get_db), current_user: dict = Depends(require_role("admin"))):
    return await service.get_all_complaint_types(db)

@router.post("/admin/complaint-types", response_model=schemas.ComplaintTypeResponse)
async def create_complaint_type(data: schemas.ComplaintTypeCreate, db: AsyncSession = Depends(get_db), current_user: dict = Depends(require_role("admin"))):
    return await service.create_complaint_type(db, data)

@router.delete("/admin/complaint-types/{type_id}")
async def delete_complaint_type(type_id: int, db: AsyncSession = Depends(get_db), current_user: dict = Depends(require_role("admin"))):
    return await service.delete_complaint_type(db, type_id)

@router.get("/admin/complaints/counts")
async def complaint_counts(db: AsyncSession = Depends(get_db), current_user: dict = Depends(require_role("admin"))):
    return await service.get_complaint_counts(db)

@router.get("/admin/complaints")
async def list_complaints(status: str = Query(None), page: int = Query(1, ge=1), page_size: int = Query(10, ge=1, le=100), search: str = Query(None), db: AsyncSession = Depends(get_db), current_user: dict = Depends(require_role("admin"))):
    return await service.list_complaints(db, status, page, page_size, search)

@router.get("/admin/complaints/{complaint_id}", response_model=schemas.ComplaintDetailsResponse)
async def get_admin_complaint_details(complaint_id: int, db: AsyncSession = Depends(get_db), current_user: dict = Depends(require_role("admin"))):
    return await service.get_complaint_details(db, complaint_id)

@router.patch("/admin/complaints/{complaint_id}", response_model=schemas.ComplaintResponse)
async def admin_edit_complaint(complaint_id: int, data: schemas.ComplaintUpdate, db: AsyncSession = Depends(get_db), current_user: dict = Depends(require_role("admin"))):
    return await service.update_complaint(db, complaint_id, data)

@router.post("/admin/complaints/{complaint_id}/assign", response_model=schemas.ComplaintResponse)
async def assign_complaint(complaint_id: int, data: schemas.ComplaintAssign, db: AsyncSession = Depends(get_db), current_user: dict = Depends(require_role("admin"))):
    return await service.assign_complaint(db, complaint_id, data)

@router.post("/admin/complaints/{complaint_id}/close", response_model=schemas.ComplaintResponse)
async def force_close_complaint(complaint_id: int, db: AsyncSession = Depends(get_db), current_user: dict = Depends(require_role("admin"))):
    return await service.force_close_complaint(db, complaint_id)

@router.get("/staff/time-slots/by-sub-location")
async def staff_time_slots_by_sub_location(sub_location_id: int, db: AsyncSession = Depends(get_db), current_user: dict = Depends(get_current_user)):
    return await service.list_staff_time_slots_by_sub_location(db, sub_location_id)

@router.get("/staff/complaints")
async def list_staff_complaints(db: AsyncSession = Depends(get_db), current_user: dict = Depends(get_current_user)):
    return await service.list_staff_complaints(db, int(current_user["id"]))

@router.get("/staff/complaints/{complaint_id}")
async def get_staff_complaint_details(complaint_id: int, db: AsyncSession = Depends(get_db), current_user: dict = Depends(get_current_user)):
    return await service.get_staff_complaint_details(db, complaint_id, int(current_user["id"]))

@router.post("/staff/complaints/{complaint_id}/start")
async def start_complaint(complaint_id: int, db: AsyncSession = Depends(get_db), current_user: dict = Depends(get_current_user)):
    return await service.start_complaint(db, complaint_id, int(current_user["id"]))
@router.post("/resident/complaints/{complaint_id}/rating", response_model=schemas.ComplaintResponse)
async def rate_complaint(complaint_id: int, data: schemas.ComplaintRate, db: AsyncSession = Depends(get_db), current_user: dict = Depends(require_role("resident"))):
    return await service.rate_complaint(db, complaint_id, data)