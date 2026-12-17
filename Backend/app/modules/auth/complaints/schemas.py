from pydantic import BaseModel
from typing import Optional, List

class ComplaintTypeCreate(BaseModel):
    name: str

class ComplaintTypeResponse(BaseModel):
    id: int
    name: str
    class Config:
        from_attributes = True

class ComplaintCreate(BaseModel):
    name: str
    contact: str
    block: str
    type_id: int
    description: str

class ComplaintResponse(BaseModel):
    id: int
    number: int
    name: str
    status: str
    description: str
    class Config:
        from_attributes = True

class ComplaintDetailsResponse(ComplaintResponse):
    staff_id: Optional[int] = None
    rating: Optional[int] = None
    staff_name: Optional[str] = None
    completion_otp: Optional[str] = None

class ComplaintUpdate(BaseModel):
    description: Optional[str] = None
    block: Optional[str] = None
    type_id: Optional[int] = None
    preferred_time: Optional[str] = None

class ComplaintAssign(BaseModel):
    staff_id: int

class ComplaintRate(BaseModel):
    stars: int
    comment: Optional[str] = None

class TrackComplaintResponse(BaseModel):
    number: int
    status: str
    description: str
    completion_otp: Optional[str] = None
    