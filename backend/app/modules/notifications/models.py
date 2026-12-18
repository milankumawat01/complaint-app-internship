from sqlalchemy import String, Boolean, ForeignKey, Text
from sqlalchemy.orm import Mapped, mapped_column
from app.core.database import Base

class NotificationTemplate(Base):
    __tablename__ = "notification_templates"
    title: Mapped[str] = mapped_column(String(200))
    body: Mapped[str] = mapped_column(Text)
    type: Mapped[str] = mapped_column(String(50))

class Notification(Base):
    __tablename__ = "notifications"
    staff_id: Mapped[int] = mapped_column(ForeignKey("staff.id"))
    title: Mapped[str] = mapped_column(String(200))
    body: Mapped[str] = mapped_column(Text)
    is_read: Mapped[bool] = mapped_column(Boolean, default=False)
    image: Mapped[str] = mapped_column(String(255), nullable=True)

class Banner(Base):
    __tablename__ = "banners"
    image: Mapped[str] = mapped_column(String(255))
    active: Mapped[bool] = mapped_column(Boolean, default=True)
    title: Mapped[str] = mapped_column(String(200), nullable=True)

class Device(Base):
    __tablename__ = "devices"
    staff_id: Mapped[int] = mapped_column(ForeignKey("staff.id"))
    push_token: Mapped[str] = mapped_column(String(500))