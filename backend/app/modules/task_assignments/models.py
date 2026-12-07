from sqlalchemy import Integer, String, Date, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column
from datetime import date
from app.core.database import Base

class TaskAssignment(Base):
    __tablename__ = "task_assignments"
    template_id: Mapped[int] = mapped_column(ForeignKey("task_templates.id"))
    staff_id: Mapped[int] = mapped_column(ForeignKey("staff.id"))
    location_id: Mapped[int] = mapped_column(ForeignKey("locations.id"))
    sub_location_id: Mapped[int] = mapped_column(ForeignKey("sub_locations.id"))
    slot_id: Mapped[int] = mapped_column(ForeignKey("time_slots.id"))
    date: Mapped[date] = mapped_column(Date)
    status: Mapped[str] = mapped_column(String(50), default="PENDING")
