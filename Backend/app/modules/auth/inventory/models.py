from sqlalchemy import String, Integer, ForeignKey, Float
from sqlalchemy.orm import Mapped, mapped_column
from app.core.database import Base

class Product(Base):
    __tablename__ = "products"
    name: Mapped[str] = mapped_column(String(100))
    unit: Mapped[str] = mapped_column(String(50))
    min_stock: Mapped[int] = mapped_column(Integer, default=0)

class Inventory(Base):
    __tablename__ = "inventory"
    product_id: Mapped[int] = mapped_column(ForeignKey("products.id"))
    quantity: Mapped[float] = mapped_column(Float, default=0.0)

class InventoryTransaction(Base):
    __tablename__ = "inventory_transactions"
    product_id: Mapped[int] = mapped_column(ForeignKey("products.id"))
    qty: Mapped[float] = mapped_column(Float)
    type: Mapped[str] = mapped_column(String(20))
    staff_id: Mapped[int] = mapped_column(ForeignKey("staff.id"), nullable=True)
    note: Mapped[str] = mapped_column(String(255), nullable=True)

class MaterialRequest(Base):
    __tablename__ = "material_requests"
    staff_id: Mapped[int] = mapped_column(ForeignKey("staff.id"))
    product_id: Mapped[int] = mapped_column(ForeignKey("products.id"))
    requested_qty: Mapped[float] = mapped_column(Float)
    issued_qty: Mapped[float] = mapped_column(Float, default=0.0)
    status: Mapped[str] = mapped_column(String(50), default="PENDING")
    reject_reason: Mapped[str] = mapped_column(String(255), nullable=True)