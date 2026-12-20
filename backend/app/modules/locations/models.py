from sqlalchemy import String, Integer, ForeignKey, Float, Boolean
from sqlalchemy.orm import Mapped, mapped_column
from app.core.database import Base

class Location(Base):
    __tablename__ = "locations"
    name: Mapped[str] = mapped_column(String(100))
    lat: Mapped[float] = mapped_column(Float)
    long: Mapped[float] = mapped_column(Float)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)

class SubLocation(Base):
    __tablename__ = "sub_locations"
    location_id: Mapped[int] = mapped_column(ForeignKey("locations.id"))
    name: Mapped[str] = mapped_column(String(100))
    floor: Mapped[str] = mapped_column(String(50))
    block: Mapped[str] = mapped_column(String(50))
    area_type: Mapped[str] = mapped_column(String(50))

class TimeSlot(Base):
    __tablename__ = "time_slots"
    label: Mapped[str] = mapped_column(String(100))
    start_time: Mapped[str] = mapped_column(String(10))
    end_time: Mapped[str] = mapped_column(String(10))