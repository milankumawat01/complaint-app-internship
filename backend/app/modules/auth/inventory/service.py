from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from fastapi import HTTPException
from app.modules.inventory.models import Product, Inventory, InventoryTransaction, MaterialRequest
from app.modules.inventory.schemas import ProductCreate, MaterialRequestCreate, MaterialIssue

async def create_product(db: AsyncSession, data: ProductCreate):
    new_product = Product(**data.model_dump())
    db.add(new_product)
    await db.commit()
    await db.refresh(new_product)
    inventory = Inventory(product_id=new_product.id, quantity=0.0)
    db.add(inventory)
    await db.commit()
    return new_product

async def add_stock(db: AsyncSession, product_id: int, qty: float, note: str):
    result = await db.execute(select(Inventory).where(Inventory.product_id == product_id))
    inv = result.scalar_one_or_none()
    if not inv:
        raise HTTPException(status_code=404, detail="Product not found")
    
    inv.quantity += qty
    txn = InventoryTransaction(product_id=product_id, qty=qty, type="ADD", note=note)
    db.add(txn)
    await db.commit()
    await db.refresh(inv)
    return inv

async def create_material_request(db: AsyncSession, staff_id: int, data: MaterialRequestCreate):
    req = MaterialRequest(staff_id=staff_id, product_id=data.product_id, requested_qty=data.requested_qty)
    db.add(req)
    await db.commit()
    await db.refresh(req)
    return req

async def issue_material(db: AsyncSession, request_id: int, data: MaterialIssue):
    result = await db.execute(select(MaterialRequest).where(MaterialRequest.id == request_id))
    req = result.scalar_one_or_none()
    if not req:
        raise HTTPException(status_code=404, detail="Request not found")
    if req.status != "PENDING":
        raise HTTPException(status_code=400, detail="Request already processed")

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