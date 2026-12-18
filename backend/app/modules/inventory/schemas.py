from pydantic import BaseModel
from typing import Optional, List

class UnitCreate(BaseModel):
    name: str
    short_name: str

class UnitUpdate(BaseModel):
    name: Optional[str] = None
    short_name: Optional[str] = None

class UnitResponse(BaseModel):
    id: int
    name: str
    short_name: str
    class Config:
        from_attributes = True

class ProductCreate(BaseModel):
    name: str
    unit_id: int
    description: Optional[str] = None
    min_stock: int = 0

class ProductUpdate(BaseModel):
    name: Optional[str] = None
    unit_id: Optional[int] = None
    description: Optional[str] = None
    min_stock: Optional[int] = None

class ProductResponse(BaseModel):
    id: int
    name: str
    unit_id: int
    description: Optional[str]
    min_stock: int
    image: Optional[str]
    class Config:
        from_attributes = True

class PaginatedProductsResponse(BaseModel):
    items: List[ProductResponse]
    total: int
    page: int
    page_size: int

class StockAdjust(BaseModel):
    product_id: int
    qty: float
    note: Optional[str] = None

class LowStockResponse(BaseModel):
    product_id: int
    name: str
    quantity: float
    min_stock: int

class IssuedHistoryResponse(BaseModel):
    id: int
    product_id: int
    qty: float
    staff_id: Optional[int]
    note: Optional[str]
    class Config:
        from_attributes = True

class RejectReasonCreate(BaseModel):
    reason: str

class RejectReasonResponse(BaseModel):
    id: int
    reason: str
    class Config:
        from_attributes = True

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
    reject_reason_id: Optional[int]
    class Config:
        from_attributes = True

class MaterialIssue(BaseModel):
    issued_qty: float

class MaterialReject(BaseModel):
    reject_reason_id: int