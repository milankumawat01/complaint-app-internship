from sqlalchemy import String, Integer, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column
from app.core.database import Base

class Profession(Base):
    __tablename__ = "professions"
    name: Mapped[str] = mapped_column(String(100), unique=True)

class Staff(Base):
    __tablename__ = "staff"
    name: Mapped[str] = mapped_column(String(100))
    age: Mapped[int] = mapped_column(Integer)
    contact: Mapped[str] = mapped_column(String(20), unique=True)
    email: Mapped[str] = mapped_column(String(100), unique=True)
    profession_id: Mapped[int] = mapped_column(ForeignKey("professions.id"))
    status: Mapped[str] = mapped_column(String(20), default="ACTIVE")
