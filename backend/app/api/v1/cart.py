from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session, selectinload

from app.api.deps import get_current_user
from app.api.v1.helpers import calc_totals, product_to_out
from app.db.session import get_db
from app.models.models import CartItem, Product, User
from app.schemas.schemas import CartItemIn, CartItemOut, CartSummary

router = APIRouter(prefix="/cart", tags=["cart"])


def _serialize_cart(db: Session, user: User) -> CartSummary:
    items = (
        db.query(CartItem)
        .options(selectinload(CartItem.product).selectinload(Product.images))
        .filter(CartItem.user_id == user.id)
        .all()
    )
    out_items: list[CartItemOut] = []
    subtotal = 0.0
    for item in items:
        product_out = product_to_out(item.product)
        out_items.append(CartItemOut(id=item.id, quantity=item.quantity, product=product_out))
        subtotal += item.product.price * item.quantity
    subtotal = round(subtotal, 2)
    shipping, tax, total = calc_totals(subtotal)
    return CartSummary(items=out_items, subtotal=subtotal, shipping=shipping, tax=tax, total=total)


@router.get("", response_model=CartSummary)
def get_cart(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return _serialize_cart(db, user)


@router.post("/items", response_model=CartSummary)
def add_to_cart(
    payload: CartItemIn,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    product = db.get(Product, payload.product_id)
    if not product or not product.is_active:
        raise HTTPException(status_code=404, detail="Product not found")
    if product.stock < payload.quantity:
        raise HTTPException(status_code=400, detail="Insufficient stock")

    existing = (
        db.query(CartItem)
        .filter(CartItem.user_id == user.id, CartItem.product_id == payload.product_id)
        .first()
    )
    if existing:
        existing.quantity += payload.quantity
        if existing.quantity > product.stock:
            raise HTTPException(status_code=400, detail="Insufficient stock")
    else:
        db.add(CartItem(user_id=user.id, product_id=payload.product_id, quantity=payload.quantity))
    db.commit()
    return _serialize_cart(db, user)


@router.patch("/items/{item_id}", response_model=CartSummary)
def update_cart_item(
    item_id: int,
    quantity: int,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if quantity < 1:
        raise HTTPException(status_code=400, detail="Quantity must be at least 1")
    item = db.query(CartItem).filter(CartItem.id == item_id, CartItem.user_id == user.id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Cart item not found")
    if item.product.stock < quantity:
        raise HTTPException(status_code=400, detail="Insufficient stock")
    item.quantity = quantity
    db.commit()
    return _serialize_cart(db, user)


@router.delete("/items/{item_id}", response_model=CartSummary)
def remove_cart_item(
    item_id: int,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    item = db.query(CartItem).filter(CartItem.id == item_id, CartItem.user_id == user.id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Cart item not found")
    db.delete(item)
    db.commit()
    return _serialize_cart(db, user)


@router.delete("", response_model=CartSummary)
def clear_cart(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    db.query(CartItem).filter(CartItem.user_id == user.id).delete()
    db.commit()
    return _serialize_cart(db, user)
