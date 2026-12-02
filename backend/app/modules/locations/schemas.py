from pydantic import BaseModel, Field
from typing import List

class LocationCreate(BaseModel):
    name: str
    lat: float = Field(..., ge=-90, le=90)
    long: float = Field(..., ge=-180, le=180)

class LocationResponse(BaseModel):
    id: int
    name: str
    lat: float
    long: float
    is_active: bool
    class Config:
        from_attributes = True

class SubLocationCreate(BaseModel):
    location_id: int
    name: str
    floor: str
    block: str
    area_type: str

class SubLocationResponse(BaseModel):
    id: int
    location_id: int
    name: str
    floor: str
    block: str
    area_type: str
    class Config:
        from_attributes = True

 
class LocationDetailsResponse(LocationResponse):
    sub_locations: List[SubLocationResponse] = []

class TimeSlotCreate(BaseModel):
    label: str
    start_time: str
    end_time: str

class TimeSlotResponse(BaseModel):
    id: int
    label: str
    start_time: str
    end_time: str
    class Config:
        from_attributes = True
