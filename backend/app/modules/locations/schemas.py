from pydantic import BaseModel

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
