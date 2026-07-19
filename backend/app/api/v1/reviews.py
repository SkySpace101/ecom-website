from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session, selectinload

from app.api.deps import get_current_user
from app.db.session import get_db
from app.models.models import Product, Review, User
from app.schemas.schemas import ReviewCreate, ReviewOut

router = APIRouter(tags=["reviews"])


@router.get("/products/{product_id}/reviews", response_model=list[ReviewOut])
def list_reviews(product_id: int, db: Session = Depends(get_db)):
    return (
        db.query(Review)
        .options(selectinload(Review.user))
        .filter(Review.product_id == product_id)
        .order_by(Review.created_at.desc())
        .all()
    )


@router.post(
    "/products/{product_id}/reviews",
    response_model=ReviewOut,
    status_code=status.HTTP_201_CREATED,
)
def create_review(
    product_id: int,
    payload: ReviewCreate,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    product = db.get(Product, product_id)
    if not product or not product.is_active:
        raise HTTPException(status_code=404, detail="Product not found")
    existing = (
        db.query(Review)
        .filter(Review.user_id == user.id, Review.product_id == product_id)
        .first()
    )
    if existing:
        raise HTTPException(status_code=400, detail="You already reviewed this product")
    review = Review(user_id=user.id, product_id=product_id, **payload.model_dump())
    db.add(review)
    db.commit()
    review = db.query(Review).options(selectinload(Review.user)).filter(Review.id == review.id).first()
    return review
