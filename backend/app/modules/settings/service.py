from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.modules.settings.models import Setting
from app.modules.settings.schemas import SettingsUpdate

async def get_settings(db: AsyncSession):
    result = await db.execute(select(Setting))
    setting = result.scalar_one_or_none()
    if not setting:
        setting = Setting()
        db.add(setting)
        await db.commit()
        await db.refresh(setting)
    return setting

async def update_settings(db: AsyncSession, data: SettingsUpdate):
    setting = await get_settings(db)
    update_data = data.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(setting, key, value)
    await db.commit()
    await db.refresh(setting)
    return setting