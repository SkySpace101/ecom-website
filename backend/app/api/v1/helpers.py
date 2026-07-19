from sqlalchemy import func
from sqlalchemy.orm import Session, selectinload

from app.core.config import settings
from app.models.models import Product, Review
from app.schemas.schemas import ProductOut


def product_to_out(product: Product, db: Session | None = None) -> ProductOut:
    avg = None
    count = 0
    if db is not None:
        row = (
            db.query(func.avg(Review.rating), func.count(Review.id))
            .filter(Review.product_id == product.id)
            .one()
        )
        avg = float(row[0]) if row[0] is not None else None
        count = int(row[1] or 0)
    elif product.reviews:
        ratings = [r.rating for r in product.reviews]
        count = len(ratings)
        avg = sum(ratings) / count if ratings else None

    data = ProductOut.model_validate(product)
    data.avg_rating = round(avg, 1) if avg is not None else None
    data.review_count = count
    return data


def calc_totals(subtotal: float) -> tuple[float, float, float]:
    shipping = 0.0 if subtotal >= settings.FREE_SHIPPING_THRESHOLD else settings.SHIPPING_FLAT_RATE
    tax = round(subtotal * settings.TAX_RATE, 2)
    total = round(subtotal + shipping + tax, 2)
    return shipping, tax, total


def load_product_query(db: Session):
    return db.query(Product).options(selectinload(Product.images), selectinload(Product.reviews))
