from pydantic import BaseModel
from datetime import date
from typing import List, Optional

class TaskAssignmentCreate(BaseModel):
    template_id: int
    staff_id: int
    location_id: int
    sub_location_id: int
    slot_id: int
    date: date

class TaskAssignmentBulkCreate(BaseModel):
    assignments: List[TaskAssignmentCreate]

class TaskAssignmentUpdate(BaseModel):
    template_id: Optional[int] = None
    staff_id: Optional[int] = None
    location_id: Optional[int] = None
    sub_location_id: Optional[int] = None
    slot_id: Optional[int] = None
    date: Optional[date] = None
    status: Optional[str] = None

class TaskAssignmentResponse(BaseModel):
    id: int
    template_id: int
    staff_id: int
    location_id: int
    sub_location_id: int
    slot_id: int
    date: date
    status: str
    
    class Config:
        from_attributes = True

class TaskAssignmentDetailsResponse(TaskAssignmentResponse):
    pass