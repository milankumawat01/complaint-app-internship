from sqlalchemy import select, func, asc, desc
from sqlalchemy.ext.asyncio import AsyncSession

async def paginate_query(db: AsyncSession, model, page: int = 1, page_size: int = 10, search: str = None, search_fields: list = [], sort: str = None):
    query = select(model)
    
    
    if search and search_fields:
        filters = [getattr(model, field).ilike(f"%{search}%") for field in search_fields]
        from sqlalchemy import or_
        query = query.where(or_(*filters))
        

    count_query = select(func.count()).select_from(query.subquery())
    total = (await db.execute(count_query)).scalar()
    
    
    if sort:
        if sort.startswith("-"):
            query = query.order_by(desc(getattr(model, sort[1:])))
        else:
            query = query.order_by(asc(getattr(model, sort)))
    else:
        query = query.order_by(model.id.desc()) 
        
    # Limit / Offset
    offset = (page - 1) * page_size
    query = query.offset(offset).limit(page_size)
    
    result = await db.execute(query)
    items = result.scalars().all()
    
    return {"items": items, "total": total, "page": page, "page_size": page_size}
