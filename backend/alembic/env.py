import asyncio
from logging.config import fileConfig
from sqlalchemy import pool
from sqlalchemy.engine import Connection
from sqlalchemy.ext.asyncio import async_engine_from_config
from alembic import context

from app.core.database import Base
from app.modules.auth.models import Admin, StaffOTP, ResidentOTP, Resident
from app.modules.staff.models import Staff, Profession
from app.modules.locations.models import Location, SubLocation, TimeSlot
from app.modules.complaints.models import Complaint, ComplaintType
from app.modules.task_templates.models import TaskTemplate
from app.modules.task_assignments.models import TaskAssignment
from app.modules.task_executions.models import TaskExecution, TaskImage
from app.modules.ai_score_rules.models import AIScoreRule
from app.modules.inventory.models import Unit, Product, Inventory, InventoryTransaction, RejectReason, MaterialRequest
from app.modules.notifications.models import NotificationTemplate, Notification, Banner, Device
from app.modules.forms.models import Form, FormResponse, ContactMessage
from app.modules.settings.models import Setting

config = context.config

if config.config_file_name is not None:
    fileConfig(config.config_file_name)

target_metadata = Base.metadata


def run_migrations_offline() -> None:
    url = config.get_main_option("sqlalchemy.url")
    context.configure(
        url=url,
        target_metadata=target_metadata,
        literal_binds=True,
        dialect_opts={"paramstyle": "named"},
    )
    with context.begin_transaction():
        context.run_migrations()


def do_run_migrations(connection: Connection) -> None:
    context.configure(connection=connection, target_metadata=target_metadata)
    with context.begin_transaction():
        context.run_migrations()


async def run_async_migrations() -> None:
    connectable = async_engine_from_config(
        config.get_section(config.config_ini_section, {}),
        prefix="sqlalchemy.",
        poolclass=pool.NullPool,
    )
    async with connectable.connect() as connection:
        await connection.run_sync(do_run_migrations)
    await connectable.dispose()


def run_migrations_online() -> None:
    asyncio.run(run_async_migrations())


if context.is_offline_mode():
    run_migrations_offline()
else:
    run_migrations_online()