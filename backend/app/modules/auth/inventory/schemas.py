from pydantic import BaseModel
from typing import Optional, List

class ProductCreate(BaseModel):
    name: str
    unit: str
    min_stock: int = 0

class ProductResponse(BaseModel):
    id: int
    name: str
    unit: str
    min_stock: int
    class Config:
        from_attributes = True

class StockAdd(BaseModel):
    product_id: int
    qty: float
    note: Optional[str] = None

class MaterialRequestCreate(BaseModel):
    product_id: int
    requested_qty: float

class MaterialRequestResponse(BaseModel):
    id: int
    staff_id: int
    product_id: int
    requested_qty: float
    issued_qty: float
    status: str
    reject_reason: Optional[str]
    class Config:
        from_attributes = True

class MaterialIssue(BaseModel):
    issued_qty: float