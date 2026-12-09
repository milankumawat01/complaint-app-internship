from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from fastapi import HTTPException
from app.modules.inventory.models import Unit, Product, Inventory
from app.modules.inventory.schemas import UnitCreate, UnitUpdate, ProductCreate, ProductUpdate
from app.core.pagination import paginate

async def create_unit(db: AsyncSession, data: UnitCreate):
    new_unit = Unit(**data.model_dump())
    db.add(new_unit)
    await db.commit()
    await db.refresh(new_unit)
    return new_unit

async def list_units(db: AsyncSession):
    result = await db.execute(select(Unit))
    return result.scalars().all()

async def update_unit(db: AsyncSession, unit_id: int, data: UnitUpdate):
    result = await db.execute(select(Unit).where(Unit.id == unit_id))
    unit = result.scalar_one_or_none()
    if not unit:
        raise HTTPException(status_code=404, detail="Unit not found")
    update_data = data.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(unit, key, value)
    await db.commit()
    await db.refresh(unit)
    return unit

async def delete_unit(db: AsyncSession, unit_id: int):
    result = await db.execute(select(Product).where(Product.unit_id == unit_id))
    if result.scalars().first():
        raise HTTPException(status_code=409, detail="Unit is in use")
    result = await db.execute(select(Unit).where(Unit.id == unit_id))
    unit = result.scalar_one_or_none()
    if not unit:
        raise HTTPException(status_code=404, detail="Unit not found")
    await db.delete(unit)
    await db.commit()
    return {"message": "Unit deleted"}

async def create_product(db: AsyncSession, data: ProductCreate):
    new_product = Product(**data.model_dump())
    db.add(new_product)
    await db.commit()
    await db.refresh(new_product)
    inventory = Inventory(product_id=new_product.id, quantity=0.0)
    db.add(inventory)
    await db.commit()
    return new_product

async def list_products(db: AsyncSession, page: int = 1, page_size: int = 10):
    return await paginate(db=db, model=Product, page=page, page_size=page_size)

async def get_product_details(db: AsyncSession, product_id: int):
    result = await db.execute(select(Product).where(Product.id == product_id))
    product = result.scalar_one_or_none()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    return product

async def update_product(db: AsyncSession, product_id: int, data: ProductUpdate):
    product = await get_product_details(db, product_id)
    update_data = data.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(product, key, value)
    await db.commit()
    await db.refresh(product)
    return product

async def delete_product(db: AsyncSession, product_id: int):
    result = await db.execute(select(Inventory).where(Inventory.product_id == product_id, Inventory.quantity > 0))
    if result.scalars().first():
        raise HTTPException(status_code=409, detail="Product has stock, cannot delete")
    product = await get_product_details(db, product_id)
    await db.delete(product)
    await db.commit()
    return {"message": "Product deleted"}
async def upload_product_image(db: AsyncSession, product_id: int, file_key: str):
    product = await get_product_details(db, product_id)
    product.image = file_key
    await db.commit()
    await db.refresh(product)
    return product
