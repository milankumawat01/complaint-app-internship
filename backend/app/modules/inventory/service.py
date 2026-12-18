from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from fastapi import HTTPException
from app.modules.inventory.models import Unit, Product, Inventory, InventoryTransaction, RejectReason, MaterialRequest
from app.modules.inventory.schemas import UnitCreate, UnitUpdate, ProductCreate, ProductUpdate, StockAdjust, RejectReasonCreate, MaterialRequestCreate, MaterialIssue, MaterialReject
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

async def adjust_stock(db: AsyncSession, data: StockAdjust):
    result = await db.execute(select(Inventory).where(Inventory.product_id == data.product_id))
    inv = result.scalar_one_or_none()
    if not inv:
        raise HTTPException(status_code=404, detail="Inventory record not found")
    if inv.quantity + data.qty < 0:
        raise HTTPException(status_code=400, detail="Stock cannot go negative")
    inv.quantity += data.qty
    txn = InventoryTransaction(product_id=data.product_id, qty=data.qty, type="ADJUST" if data.qty > 0 else "ISSUE", note=data.note)
    db.add(txn)
    await db.commit()
    await db.refresh(inv)
    return {"product_id": inv.product_id, "new_quantity": inv.quantity}

async def get_low_stock_products(db: AsyncSession):
    query = select(Product, Inventory).join(Inventory, Product.id == Inventory.product_id).where(Inventory.quantity <= Product.min_stock)
    result = await db.execute(query)
    rows = result.all()
    return [{"product_id": p.id, "name": p.name, "quantity": i.quantity, "min_stock": p.min_stock} for p, i in rows]

async def get_issued_history(db: AsyncSession):
    result = await db.execute(select(InventoryTransaction).where(InventoryTransaction.type == "ISSUE"))
    return result.scalars().all()

async def create_reject_reason(db: AsyncSession, data: RejectReasonCreate):
    reason = RejectReason(reason=data.reason)
    db.add(reason)
    await db.commit()
    await db.refresh(reason)
    return reason

async def list_reject_reasons(db: AsyncSession):
    result = await db.execute(select(RejectReason))
    return result.scalars().all()

async def delete_reject_reason(db: AsyncSession, reason_id: int):
    result = await db.execute(select(RejectReason).where(RejectReason.id == reason_id))
    reason = result.scalar_one_or_none()
    if not reason:
        raise HTTPException(status_code=404, detail="Reject reason not found")
    await db.delete(reason)
    await db.commit()
    return {"message": "Reject reason deleted"}

async def create_material_request(db: AsyncSession, staff_id: int, data: MaterialRequestCreate):
    req = MaterialRequest(staff_id=staff_id, product_id=data.product_id, requested_qty=data.requested_qty)
    db.add(req)
    await db.commit()
    await db.refresh(req)
    return req

async def list_material_requests(db: AsyncSession, status: str = None, page: int = 1, page_size: int = 10):
    query = select(MaterialRequest)
    if status:
        query = query.where(MaterialRequest.status == status)
    return await paginate(db=db, model=MaterialRequest, page=page, page_size=page_size)

async def accept_material_request(db: AsyncSession, request_id: int):
    result = await db.execute(select(MaterialRequest).where(MaterialRequest.id == request_id))
    req = result.scalar_one_or_none()
    if not req or req.status != "PENDING":
        raise HTTPException(status_code=400, detail="Invalid request")
    req.status = "ACCEPTED"
    await db.commit()
    await db.refresh(req)
    return req

async def reject_material_request(db: AsyncSession, request_id: int, data: MaterialReject):
    result = await db.execute(select(MaterialRequest).where(MaterialRequest.id == request_id))
    req = result.scalar_one_or_none()
    if not req or req.status != "PENDING":
        raise HTTPException(status_code=400, detail="Invalid request")
    req.status = "REJECTED"
    req.reject_reason_id = data.reject_reason_id
    await db.commit()
    await db.refresh(req)
    return req

async def issue_material(db: AsyncSession, request_id: int, data: MaterialIssue):
    result = await db.execute(select(MaterialRequest).where(MaterialRequest.id == request_id))
    req = result.scalar_one_or_none()
    if not req or req.status != "ACCEPTED":
        raise HTTPException(status_code=400, detail="Request not accepted")
    result = await db.execute(select(Inventory).where(Inventory.product_id == req.product_id))
    inv = result.scalar_one_or_none()
    if not inv or inv.quantity < data.issued_qty:
        raise HTTPException(status_code=400, detail="Not enough stock")
    inv.quantity -= data.issued_qty
    txn = InventoryTransaction(product_id=req.product_id, qty=-data.issued_qty, type="ISSUE", staff_id=req.staff_id)
    db.add(txn)
    req.issued_qty = data.issued_qty
    req.status = "ISSUED"
    await db.commit()
    return req