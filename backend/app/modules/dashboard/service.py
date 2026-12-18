from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from app.modules.complaints.models import Complaint
from app.modules.task_executions.models import TaskExecution
from app.modules.inventory.models import Product, Inventory, MaterialRequest, InventoryTransaction

async def get_admin_dashboard(db: AsyncSession):
    total_complaints = await db.execute(select(func.count(Complaint.id)))
    pending_complaints = await db.execute(select(func.count(Complaint.id)).where(Complaint.status == "PENDING"))
    completed_complaints = await db.execute(select(func.count(Complaint.id)).where(Complaint.status == "COMPLETED"))

    total_tasks = await db.execute(select(func.count(TaskExecution.id)))
    completed_tasks = await db.execute(select(func.count(TaskExecution.id)).where(TaskExecution.status == "COMPLETED"))

    total_products = await db.execute(select(func.count(Product.id)))
    total_stock = await db.execute(select(func.sum(Inventory.quantity)))
    pending_requests = await db.execute(select(func.count(MaterialRequest.id)).where(MaterialRequest.status == "PENDING"))

    return {
        "complaints": {
            "total": total_complaints.scalar() or 0,
            "pending": pending_complaints.scalar() or 0,
            "completed": completed_complaints.scalar() or 0
        },
        "tasks": {
            "total": total_tasks.scalar() or 0,
            "completed": completed_tasks.scalar() or 0
        },
        "inventory": {
            "total_products": total_products.scalar() or 0,
            "total_stock": total_stock.scalar() or 0.0,
            "pending_requests": pending_requests.scalar() or 0
        }
    }

async def get_task_execution_dashboard(db: AsyncSession):
    total = await db.execute(select(func.count(TaskExecution.id)))
    completed = await db.execute(select(func.count(TaskExecution.id)).where(TaskExecution.status == "COMPLETED"))
    in_review = await db.execute(select(func.count(TaskExecution.id)).where(TaskExecution.status == "IN_REVIEW"))
    rejected = await db.execute(select(func.count(TaskExecution.id)).where(TaskExecution.status == "REJECTED"))
    avg_score = await db.execute(select(func.avg(TaskExecution.ai_score)))
    return {
        "total": total.scalar() or 0,
        "completed": completed.scalar() or 0,
        "in_review": in_review.scalar() or 0,
        "rejected": rejected.scalar() or 0,
        "average_score": round(avg_score.scalar() or 0.0, 2)
    }

async def get_inventory_dashboard(db: AsyncSession):
    total_products = await db.execute(select(func.count(Product.id)))
    total_stock = await db.execute(select(func.sum(Inventory.quantity)))
    low_stock = await db.execute(
        select(func.count(Inventory.id))
        .join(Product, Product.id == Inventory.product_id)
        .where(Inventory.quantity <= Product.min_stock)
    )
    pending_requests = await db.execute(select(func.count(MaterialRequest.id)).where(MaterialRequest.status == "PENDING"))
    return {
        "total_products": total_products.scalar() or 0,
        "total_stock": total_stock.scalar() or 0.0,
        "low_stock_count": low_stock.scalar() or 0,
        "pending_requests": pending_requests.scalar() or 0
    }

async def export_complaints(db: AsyncSession):
    result = await db.execute(select(Complaint))
    complaints = result.scalars().all()
    return [{"id": c.id, "number": c.number, "name": c.name, "status": c.status, "description": c.description} for c in complaints]

async def export_task_executions(db: AsyncSession):
    result = await db.execute(select(TaskExecution))
    executions = result.scalars().all()
    return [{"id": e.id, "assignment_id": e.assignment_id, "status": e.status, "ai_score": e.ai_score} for e in executions]

async def export_issued_history(db: AsyncSession):
    result = await db.execute(select(InventoryTransaction).where(InventoryTransaction.type == "ISSUE"))
    txns = result.scalars().all()
    return [{"id": t.id, "product_id": t.product_id, "qty": t.qty, "staff_id": t.staff_id, "note": t.note} for t in txns]