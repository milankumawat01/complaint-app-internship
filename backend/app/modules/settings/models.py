from sqlalchemy import Boolean, Integer, String
from sqlalchemy.orm import Mapped, mapped_column
from app.core.database import Base

class Setting(Base):
    __tablename__ = "settings"
    gps_mandatory: Mapped[bool] = mapped_column(Boolean, default=False)
    complaint_number_start: Mapped[int] = mapped_column(Integer, default=1001)
    shift_start: Mapped[str] = mapped_column(String(10), default="06:00")
    shift_end: Mapped[str] = mapped_column(String(10), default="22:00")
    auto_accept_requests: Mapped[bool] = mapped_column(Boolean, default=False)