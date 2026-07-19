from fastapi import APIRouter, Depends
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.api.deps import require_admin
from app.db.session import get_db
from app.models.models import Order, Product, User

router = APIRouter(prefix="/admin", tags=["admin"])


@router.get("/stats")
def admin_stats(_: User = Depends(require_admin), db: Session = Depends(get_db)):
    revenue = db.query(func.coalesce(func.sum(Order.total), 0.0)).scalar() or 0.0
    return {
        "users": db.query(func.count(User.id)).scalar() or 0,
        "products": db.query(func.count(Product.id)).filter(Product.is_active.is_(True)).scalar() or 0,
        "orders": db.query(func.count(Order.id)).scalar() or 0,
        "revenue": round(float(revenue), 2),
    }
