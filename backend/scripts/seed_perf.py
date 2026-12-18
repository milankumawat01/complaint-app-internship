import asyncio
import random
from datetime import date, datetime
from app.core.database import AsyncSessionLocal
from app.modules.complaints.models import Complaint, ComplaintType
from app.modules.task_executions.models import TaskExecution
from app.modules.task_assignments.models import TaskAssignment

async def seed():
    async with AsyncSessionLocal() as db:
        ctype = ComplaintType(name="PerfType")
        db.add(ctype)
        await db.commit()
        await db.refresh(ctype)

        complaints = [
            Complaint(
                number=2000 + i,
                name=f"User {i}",
                contact="9999999999",
                block="A",
                type_id=ctype.id,
                description="Perf test",
                status=random.choice(["PENDING", "ASSIGNED", "IN_PROGRESS", "COMPLETED"]),
            )
            for i in range(50000)
        ]
        db.add_all(complaints)
        await db.commit()
        print("Seeded 50k complaints")

asyncio.run(seed())