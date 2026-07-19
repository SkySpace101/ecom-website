from datetime import datetime

from pydantic import BaseModel, ConfigDict, EmailStr, Field

from app.models.models import OrderStatus, UserRole


# ---------- Auth / Users ----------

class UserCreate(BaseModel):
    email: EmailStr
    full_name: str = Field(min_length=1, max_length=255)
    password: str = Field(min_length=8, max_length=128)


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    email: EmailStr
    full_name: str
    role: UserRole
    created_at: datetime


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


# ---------- Addresses ----------

class AddressBase(BaseModel):
    line1: str
    line2: str | None = None
    city: str
    state: str
    postal_code: str
    country: str
    is_default: bool = False


class AddressCreate(AddressBase):
    pass


class AddressOut(AddressBase):
    model_config = ConfigDict(from_attributes=True)

    id: int


# ---------- Categories ----------

class CategoryBase(BaseModel):
    name: str
    slug: str
    description: str | None = None
    parent_id: int | None = None


class CategoryCreate(CategoryBase):
    pass


class CategoryOut(CategoryBase):
    model_config = ConfigDict(from_attributes=True)

    id: int


# ---------- Products ----------

class ProductImageOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    url: str
    alt_text: str | None = None
    sort_order: int


class ProductBase(BaseModel):
    name: str
    slug: str
    description: str = ""
    price: float = Field(ge=0)
    compare_at_price: float | None = None
    sku: str | None = None
    stock: int = Field(default=0, ge=0)
    is_active: bool = True
    is_featured: bool = False
    brand: str | None = None
    category_id: int | None = None


class ProductCreate(ProductBase):
    image_urls: list[str] = []


class ProductUpdate(BaseModel):
    name: str | None = None
    description: str | None = None
    price: float | None = Field(default=None, ge=0)
    compare_at_price: float | None = None
    sku: str | None = None
    stock: int | None = Field(default=None, ge=0)
    is_active: bool | None = None
    is_featured: bool | None = None
    brand: str | None = None
    category_id: int | None = None


class ProductOut(ProductBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    created_at: datetime
    images: list[ProductImageOut] = []
    avg_rating: float | None = None
    review_count: int = 0


class PaginatedProducts(BaseModel):
    items: list[ProductOut]
    total: int
    page: int
    page_size: int
    pages: int


# ---------- Cart ----------

class CartItemIn(BaseModel):
    product_id: int
    quantity: int = Field(default=1, ge=1)


class CartItemOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    quantity: int
    product: ProductOut


class CartSummary(BaseModel):
    items: list[CartItemOut]
    subtotal: float
    shipping: float
    tax: float
    total: float


# ---------- Wishlist ----------

class WishlistItemOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    product: ProductOut


# ---------- Orders ----------

class CheckoutIn(BaseModel):
    address_id: int | None = None
    shipping_address: str | None = None  # free-form fallback if no saved address


class OrderItemOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    product_id: int | None
    product_name: str
    unit_price: float
    quantity: int


class OrderOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    status: OrderStatus
    subtotal: float
    shipping: float
    tax: float
    total: float
    shipping_address: str
    created_at: datetime
    items: list[OrderItemOut]


class OrderStatusUpdate(BaseModel):
    status: OrderStatus


# ---------- Reviews ----------

class ReviewCreate(BaseModel):
    rating: int = Field(ge=1, le=5)
    title: str | None = None
    body: str | None = None


class ReviewOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    rating: int
    title: str | None
    body: str | None
    created_at: datetime
    user: UserOut
