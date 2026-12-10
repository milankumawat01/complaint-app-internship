from sqlalchemy import Integer, String, Float, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column
from app.core.database import Base

class Unit(Base):
    __tablename__ = "units"
    name: Mapped[str] = mapped_column(String(100))
    short_name: Mapped[str] = mapped_column(String(20))

class Product(Base):
    __tablename__ = "products"
    name: Mapped[str] = mapped_column(String(100))
    unit_id: Mapped[int] = mapped_column(ForeignKey("units.id"))
    description: Mapped[str] = mapped_column(String(255), nullable=True)
    min_stock: Mapped[int] = mapped_column(Integer, default=0)
    image: Mapped[str] = mapped_column(String(255), nullable=True)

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

class RejectReason(Base):
    __tablename__ = "reject_reasons"
    reason: Mapped[str] = mapped_column(String(255))

class MaterialRequest(Base):
    __tablename__ = "material_requests"
    staff_id: Mapped[int] = mapped_column(ForeignKey("staff.id"))
    product_id: Mapped[int] = mapped_column(ForeignKey("products.id"))
    requested_qty: Mapped[float] = mapped_column(Float)
    issued_qty: Mapped[float] = mapped_column(Float, default=0.0)
    status: Mapped[str] = mapped_column(String(50), default="PENDING")
    reject_reason_id: Mapped[int] = mapped_column(ForeignKey("reject_reasons.id"), nullable=True)
