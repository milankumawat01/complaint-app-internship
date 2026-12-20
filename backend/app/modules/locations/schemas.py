from pydantic import BaseModel, Field
from typing import List, Optional

class LocationCreate(BaseModel):
    name: str
    lat: float = Field(..., ge=-90, le=90)
    long: float = Field(..., ge=-180, le=180)

class LocationUpdate(BaseModel):
    name: Optional[str] = None
    lat: Optional[float] = Field(None, ge=-90, le=90)
    long: Optional[float] = Field(None, ge=-180, le=180)

class LocationStatusUpdate(BaseModel):
    is_active: bool

class LocationResponse(BaseModel):
    id: int
    name: str
    lat: float
    long: float
    is_active: bool = True
    class Config:
        from_attributes = True

class PaginatedLocationsResponse(BaseModel):
    items: List[LocationResponse]
    total: int
    page: int
    page_size: int

class SubLocationCreate(BaseModel):
    location_id: int
    name: str
    floor: str
    block: str
    area_type: str

class SubLocationUpdate(BaseModel):
    name: Optional[str] = None
    floor: Optional[str] = None
    block: Optional[str] = None
    area_type: Optional[str] = None

class SubLocationResponse(BaseModel):
    id: int
    location_id: int
    name: str
    floor: str
    block: str
    area_type: str
    class Config:
        from_attributes = True

class PaginatedSubLocationsResponse(BaseModel):
    items: List[SubLocationResponse]
    total: int
    page: int
    page_size: int

class LocationDetailsResponse(LocationResponse):
    sub_locations: List[SubLocationResponse] = []

class TimeSlotCreate(BaseModel):
    label: str
    start_time: str
    end_time: str

class TimeSlotUpdate(BaseModel):
    label: Optional[str] = None
    start_time: Optional[str] = None
    end_time: Optional[str] = None

class TimeSlotResponse(BaseModel):
    id: int
    label: str
    start_time: str
    end_time: str
    class Config:
        from_attributes = True