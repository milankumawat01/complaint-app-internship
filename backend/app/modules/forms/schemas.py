from pydantic import BaseModel
from typing import Optional, Any, Dict

class FormCreate(BaseModel):
    name: str
    fields: Dict[str, Any]

class FormUpdate(BaseModel):
    name: Optional[str] = None
    fields: Optional[Dict[str, Any]] = None

class FormResponse(BaseModel):
    id: int
    name: str
    fields: Dict[str, Any]
    class Config:
        from_attributes = True
