from pydantic import BaseModel
from typing import Optional, Any, Dict

class FormCreate(BaseModel):
    name: str
    fields: Dict[str, Any]

class FormUpdate(BaseModel):
    name: Optional[str] = None
    fields: Optional[Dict[str, Any]] = None

class FormResponse(BaseModel) :
    id: int
    name: str
    fields: Dict[str, Any]
    class Config:
        from_attributes = True

class FormResponseCreate(BaseModel):
    form_id: int
    data: Dict[str, Any]

class FormResponseOut(BaseModel):
    id: int
    form_id: int
    data: Dict[str, Any]
    class Config:
        from_attributes = True

class ContactCreate(BaseModel):
    name: str
    email: str
    message: str

class ContactResponse(BaseModel):
    id: int
    name: str
    email: str
    message: str
    class Config:
        from_attributes = True