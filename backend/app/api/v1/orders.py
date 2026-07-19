from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session, selectinload

from app.api.deps import get_current_user, require_admin
from app.api.v1.helpers import calc_totals
from app.db.session import get_db
from app.models.models import Address, CartItem, Order, OrderItem, OrderStatus, Product, User
from app.schemas.schemas import CheckoutIn, OrderOut, OrderStatusUpdate

router = APIRouter(prefix="/orders", tags=["orders"])


@router.post("/checkout", response_model=OrderOut, status_code=status.HTTP_201_CREATED)
def checkout(
    payload: CheckoutIn,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    cart_items = (
        db.query(CartItem)
        .options(selectinload(CartItem.product))
        .filter(CartItem.user_id == user.id)
        .all()
    )
    if not cart_items:
        raise HTTPException(status_code=400, detail="Cart is empty")

    shipping_address = payload.shipping_address
    if payload.address_id:
        addr = db.query(Address).filter(Address.id == payload.address_id, Address.user_id == user.id).first()
        if not addr:
            raise HTTPException(status_code=404, detail="Address not found")
        shipping_address = (
            f"{addr.line1}"
            + (f", {addr.line2}" if addr.line2 else "")
            + f", {addr.city}, {addr.state} {addr.postal_code}, {addr.country}"
        )
    if not shipping_address:
        raise HTTPException(status_code=400, detail="Shipping address required")

    for item in cart_items:
        if not item.product.is_active:
            raise HTTPException(status_code=400, detail=f"{item.product.name} is unavailable")
        if item.product.stock < item.quantity:
            raise HTTPException(status_code=400, detail=f"Insufficient stock for {item.product.name}")

    subtotal = round(sum(i.product.price * i.quantity for i in cart_items), 2)
    shipping, tax, total = calc_totals(subtotal)

    order = Order(
        user_id=user.id,
        status=OrderStatus.paid,  # demo: payment succeeds immediately; swap for gateway
        subtotal=subtotal,
        shipping=shipping,
        tax=tax,
        total=total,
        shipping_address=shipping_address,
    )
    db.add(order)
    db.flush()

    for item in cart_items:
        db.add(
            OrderItem(
                order_id=order.id,
                product_id=item.product_id,
                product_name=item.product.name,
                unit_price=item.product.price,
                quantity=item.quantity,
            )
        )
        item.product.stock -= item.quantity
        db.delete(item)

    db.commit()
    order = (
        db.query(Order)
        .options(selectinload(Order.items))
        .filter(Order.id == order.id)
        .first()
    )
    return order


@router.get("", response_model=list[OrderOut])
def list_my_orders(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return (
        db.query(Order)
        .options(selectinload(Order.items))
        .filter(Order.user_id == user.id)
        .order_by(Order.created_at.desc())
        .all()
    )


@router.get("/admin/all", response_model=list[OrderOut])
def list_all_orders(_: User = Depends(require_admin), db: Session = Depends(get_db)):
    return (
        db.query(Order)
        .options(selectinload(Order.items))
        .order_by(Order.created_at.desc())
        .all()
    )


@router.get("/{order_id}", response_model=OrderOut)
def get_order(order_id: int, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    order = (
        db.query(Order)
        .options(selectinload(Order.items))
        .filter(Order.id == order_id)
        .first()
    )
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    if order.user_id != user.id and user.role.value != "admin":
        raise HTTPException(status_code=403, detail="Forbidden")
    return order


@router.patch("/{order_id}/status", response_model=OrderOut)
def update_order_status(
    order_id: int,
    payload: OrderStatusUpdate,
    _: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    order = db.query(Order).options(selectinload(Order.items)).filter(Order.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    order.status = payload.status
    db.commit()
    db.refresh(order)
    return order
