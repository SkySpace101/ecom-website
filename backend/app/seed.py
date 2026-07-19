"""Seed the database with demo catalog, admin, and customer accounts.

Run from the backend directory:
    python -m app.seed
"""

from app.core.security import hash_password
from app.db.base import Base
from app.db.session import SessionLocal, engine
from app.models.models import Category, Product, ProductImage, User, UserRole

# Unsplash-style placeholder images (stable CDN) for a polished demo catalog.
PRODUCTS = [
    {
        "name": "Nordic Ceramic Pour-Over Set",
        "slug": "nordic-ceramic-pour-over",
        "description": "Hand-glazed stoneware pour-over dripper and mug. Ideal for slow mornings and precise brewing.",
        "price": 48.0,
        "compare_at_price": 62.0,
        "sku": "KIT-001",
        "stock": 42,
        "is_featured": True,
        "brand": "Atelier Home",
        "category": "home",
        "images": [
            "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=800&q=80",
            "https://images.unsplash.com/photo-1511920170033-f8396924c348?w=800&q=80",
        ],
    },
    {
        "name": "Meridian Leather Weekender",
        "slug": "meridian-leather-weekender",
        "description": "Full-grain leather duffel with brass hardware and a removable shoulder strap. Built for overnight trips.",
        "price": 189.0,
        "compare_at_price": 220.0,
        "sku": "BAG-014",
        "stock": 18,
        "is_featured": True,
        "brand": "Meridian Goods",
        "category": "accessories",
        "images": [
            "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&q=80",
            "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=800&q=80",
        ],
    },
    {
        "name": "Lumen Desk Lamp",
        "slug": "lumen-desk-lamp",
        "description": "Matte brass task lamp with a warm dimmable LED and weighted base. Designed for focused work.",
        "price": 129.0,
        "compare_at_price": None,
        "sku": "LGT-008",
        "stock": 35,
        "is_featured": True,
        "brand": "Lumen Studio",
        "category": "home",
        "images": [
            "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=800&q=80",
        ],
    },
    {
        "name": "Coastal Linen Shirt",
        "slug": "coastal-linen-shirt",
        "description": "Relaxed-fit European linen shirt in warm sand. Breathable, garment-washed, and easy to layer.",
        "price": 78.0,
        "compare_at_price": 95.0,
        "sku": "APP-022",
        "stock": 60,
        "is_featured": False,
        "brand": "Harbor & Co",
        "category": "apparel",
        "images": [
            "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=800&q=80",
        ],
    },
    {
        "name": "Trail Runner Pro",
        "slug": "trail-runner-pro",
        "description": "Lightweight trail shoe with grippy outsole and cushioned midsole. Ready for rocky paths and city parks.",
        "price": 145.0,
        "compare_at_price": None,
        "sku": "FTW-031",
        "stock": 28,
        "is_featured": True,
        "brand": "Peak Form",
        "category": "footwear",
        "images": [
            "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&q=80",
        ],
    },
    {
        "name": "Cedarwood Candle Trio",
        "slug": "cedarwood-candle-trio",
        "description": "Three soy-blend candles: cedarwood, bergamot, and amber. Clean burn, cotton wick, reusable vessels.",
        "price": 54.0,
        "compare_at_price": 66.0,
        "sku": "HOM-019",
        "stock": 80,
        "is_featured": False,
        "brand": "Atelier Home",
        "category": "home",
        "images": [
            "https://images.unsplash.com/photo-1602602670534-b0f8c5b0b5b5?w=800&q=80",
            "https://images.unsplash.com/photo-1603006905003-be475563bc59?w=800&q=80",
        ],
    },
    {
        "name": "Aero Wireless Earbuds",
        "slug": "aero-wireless-earbuds",
        "description": "Noise-isolating earbuds with 28-hour case battery, IPX5 rating, and a matte teal finish.",
        "price": 119.0,
        "compare_at_price": 149.0,
        "sku": "TEC-007",
        "stock": 50,
        "is_featured": True,
        "brand": "Aero Labs",
        "category": "electronics",
        "images": [
            "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=800&q=80",
        ],
    },
    {
        "name": "Canyon Daypack 22L",
        "slug": "canyon-daypack-22l",
        "description": "Weather-resistant daypack with padded laptop sleeve and hidden zip pocket. Teal accents on charcoal.",
        "price": 98.0,
        "compare_at_price": None,
        "sku": "BAG-027",
        "stock": 40,
        "is_featured": False,
        "brand": "Peak Form",
        "category": "accessories",
        "images": [
            "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&q=80",
        ],
    },
    {
        "name": "Studio Ceramic Mug",
        "slug": "studio-ceramic-mug",
        "description": "12oz speckled mug thrown on the wheel. Comfortable handle, microwave safe.",
        "price": 28.0,
        "compare_at_price": None,
        "sku": "KIT-004",
        "stock": 120,
        "is_featured": False,
        "brand": "Atelier Home",
        "category": "home",
        "images": [
            "https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=800&q=80",
        ],
    },
    {
        "name": "Horizon Chronograph Watch",
        "slug": "horizon-chronograph-watch",
        "description": "Stainless steel chronograph with sapphire crystal and a soft leather strap in warm taupe.",
        "price": 245.0,
        "compare_at_price": 289.0,
        "sku": "ACC-011",
        "stock": 15,
        "is_featured": True,
        "brand": "Meridian Goods",
        "category": "accessories",
        "images": [
            "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&q=80",
        ],
    },
    {
        "name": "Merino Crew Sweater",
        "slug": "merino-crew-sweater",
        "description": "Fine-gauge merino wool crew in deep teal. Temperature regulating and naturally odor resistant.",
        "price": 112.0,
        "compare_at_price": None,
        "sku": "APP-041",
        "stock": 45,
        "is_featured": False,
        "brand": "Harbor & Co",
        "category": "apparel",
        "images": [
            "https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=800&q=80",
        ],
    },
    {
        "name": "Portable Espresso Maker",
        "slug": "portable-espresso-maker",
        "description": "Manual portable espresso press for travel and camping. Compatible with ground coffee and pods.",
        "price": 89.0,
        "compare_at_price": 110.0,
        "sku": "KIT-012",
        "stock": 33,
        "is_featured": False,
        "brand": "Aero Labs",
        "category": "electronics",
        "images": [
            "https://images.unsplash.com/photo-1517701604599-bb29b565090c?w=800&q=80",
        ],
    },
]

CATEGORIES = [
    ("Home & Living", "home", "Furniture accents, kitchenware, and calm interiors."),
    ("Apparel", "apparel", "Everyday essentials in natural fabrics."),
    ("Footwear", "footwear", "Trail and city shoes built to last."),
    ("Accessories", "accessories", "Bags, watches, and finishing pieces."),
    ("Electronics", "electronics", "Thoughtful tech for work and travel."),
]


def seed() -> None:
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        if db.query(User).first():
            print("Database already seeded — skipping.")
            return

        admin = User(
            email="admin@example.com",
            full_name="Meridian Admin",
            hashed_password=hash_password("admin12345"),
            role=UserRole.admin,
        )
        customer = User(
            email="customer@example.com",
            full_name="Alex Rivera",
            hashed_password=hash_password("customer123"),
            role=UserRole.customer,
        )
        db.add_all([admin, customer])

        cat_map: dict[str, Category] = {}
        for name, slug, desc in CATEGORIES:
            cat = Category(name=name, slug=slug, description=desc)
            db.add(cat)
            cat_map[slug] = cat
        db.flush()

        for item in PRODUCTS:
            product = Product(
                name=item["name"],
                slug=item["slug"],
                description=item["description"],
                price=item["price"],
                compare_at_price=item["compare_at_price"],
                sku=item["sku"],
                stock=item["stock"],
                is_featured=item["is_featured"],
                brand=item["brand"],
                category_id=cat_map[item["category"]].id,
            )
            db.add(product)
            db.flush()
            for i, url in enumerate(item["images"]):
                db.add(ProductImage(product_id=product.id, url=url, alt_text=item["name"], sort_order=i))

        db.commit()
        print("Seeded admin@meridian.test / admin12345")
        print("Seeded customer@meridian.test / customer123")
        print(f"Seeded {len(PRODUCTS)} products across {len(CATEGORIES)} categories.")
    finally:
        db.close()


if __name__ == "__main__":
    seed()
