from sqlalchemy import String, JSON, ForeignKey, Text
from sqlalchemy.orm import Mapped, mapped_column
from app.core.database import Base

class Form(Base):
    __tablename__ = "forms"
    name: Mapped[str] = mapped_column(String(200))
    fields: Mapped[dict] = mapped_column(JSON)

class FormResponse(Base):
    __tablename__ = "form_responses"
    form_id: Mapped[int] = mapped_column(ForeignKey("forms.id"))
    data: Mapped[dict] = mapped_column(JSON)

class ContactMessage(Base):
    __tablename__ = "contact_messages"
    name: Mapped[str] = mapped_column(String(100))
    email: Mapped[str] = mapped_column(String(100))
    message: Mapped[str] = mapped_column(Text)