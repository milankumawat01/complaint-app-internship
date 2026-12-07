from sqlalchemy import select, func, or_
from sqlalchemy.ext.asyncio import AsyncSession

async def paginate(db: AsyncSession, model, page: int = 1, page_size: int = 10, search: str = None, search_fields: list = None):
    if search_fields is None:
        search_fields = []
        
    query = select(model)
    
    if search and search_fields:
        filters = [getattr(model, field).ilike(f"%{search}%") for field in search_fields]
        query = query.where(or_(*filters))
        
    count_query = select(func.count()).select_from(query.subquery())
    total = (await db.execute(count_query)).scalar()
    
    offset = (page - 1) * page_size
    query = query.offset(offset).limit(page_size)
    
    result = await db.execute(query)
    items = result.scalars().all()
    
    return {"items": items, "total": total, "page": page, "page_size": page_size}