from sqlalchemy import String, Integer, ForeignKey, Text, Float
from sqlalchemy.orm import Mapped, mapped_column
from app.core.database import Base

class ComplaintType(Base):
    __tablename__ = "complaint_types"
    name: Mapped[str] = mapped_column(String(100), unique=True)

class Complaint(Base):
    __tablename__ = "complaints"
    number: Mapped[int] = mapped_column(Integer, unique=True, index=True)
    name: Mapped[str] = mapped_column(String(100))
    contact: Mapped[str] = mapped_column(String(20))
    block: Mapped[str] = mapped_column(String(50))
    type_id: Mapped[int] = mapped_column(ForeignKey("complaint_types.id"))
    description: Mapped[str] = mapped_column(Text)
    status: Mapped[str] = mapped_column(String(20), default="PENDING")
    staff_id: Mapped[int] = mapped_column(Integer, nullable=True)
    rating: Mapped[int] = mapped_column(Integer, nullable=True)
