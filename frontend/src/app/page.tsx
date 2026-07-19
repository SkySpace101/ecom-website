import Link from "next/link";
import { ArrowRight, Package, ShieldCheck, Truck } from "lucide-react";
import { ProductGrid } from "@/components/product-card";
import { apiFetch } from "@/lib/api";
import type { Category, PaginatedProducts } from "@/lib/types";

async function getHomeData() {
  try {
    const [featured, categories] = await Promise.all([
      apiFetch<PaginatedProducts>("/products", { query: { featured: true, page_size: 8 } }),
      apiFetch<Category[]>("/categories"),
    ]);
    return { featured: featured.items, categories };
  } catch {
    return { featured: [], categories: [] as Category[] };
  }
}

export default async function HomePage() {
  const { featured, categories } = await getHomeData();

  return (
    <div>
      <section
        className="relative overflow-hidden border-b border-border"
        style={{
          background: "linear-gradient(135deg, var(--hero-from), var(--hero-to))",
        }}
      >
        <div className="container-page grid items-center gap-10 py-16 md:grid-cols-2 md:py-24">
          <div className="text-white">
            <p className="mb-3 text-sm font-semibold uppercase tracking-[0.18em] text-white/70">
              General-purpose commerce
            </p>
            <h1 className="font-display text-4xl font-semibold leading-tight md:text-5xl lg:text-6xl">
              Sell anything. Scale calmly.
            </h1>
            <p className="mt-4 max-w-lg text-base leading-relaxed text-white/80 md:text-lg">
              Meridian is a ready foundation for apparel, home, electronics, or specialty retail —
              with catalog, cart, checkout, reviews, wishlist, and admin baked in.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/shop" className="btn bg-white text-[#0f6b63] hover:bg-white/90">
                Browse catalog <ArrowRight size={16} />
              </Link>
              <Link href="/about" className="btn border border-white/30 bg-white/10 text-white hover:bg-white/15">
                Why Meridian
              </Link>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3 text-sm text-white/90">
            {[
              { icon: Package, title: "Extensible catalog", body: "Categories, brands, inventory, and featured collections." },
              { icon: Truck, title: "Checkout ready", body: "Cart totals, tax, shipping thresholds, order history." },
              { icon: ShieldCheck, title: "Secure auth", body: "JWT sessions with customer and admin roles." },
              { icon: ArrowRight, title: "API-first", body: "FastAPI backend you can grow into microservices." },
            ].map((item) => (
              <div key={item.title} className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur">
                <item.icon className="mb-2 text-[#f07a5d]" size={20} />
                <h3 className="font-semibold">{item.title}</h3>
                <p className="mt-1 text-white/70">{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container-page py-14">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-semibold md:text-3xl">Shop by category</h2>
            <p className="mt-1 text-sm text-muted-foreground">Adapt these verticals to any ecommerce use case.</p>
          </div>
          <Link href="/shop" className="text-sm font-semibold text-primary hover:underline">
            View all
          </Link>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/shop?category=${cat.slug}`}
              className="card-surface group p-5 transition hover:border-primary"
            >
              <h3 className="font-semibold group-hover:text-primary">{cat.name}</h3>
              <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{cat.description}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="border-y border-border bg-muted/40 py-14">
        <div className="container-page">
          <div className="mb-8 flex items-end justify-between">
            <div>
              <h2 className="font-display text-2xl font-semibold md:text-3xl">Featured picks</h2>
              <p className="mt-1 text-sm text-muted-foreground">Curated for the demo catalog — swap with your own SKUs.</p>
            </div>
          </div>
          <ProductGrid products={featured} />
        </div>
      </section>

      <section className="container-page py-16">
        <div className="card-surface overflow-hidden md:grid md:grid-cols-2">
          <div className="bg-[linear-gradient(160deg,#0f6b63,#1a3d38)] p-8 text-white md:p-12">
            <h2 className="font-display text-3xl font-semibold">Built to extend</h2>
            <p className="mt-3 text-white/80">
              Layer payment gateways, multi-warehouse inventory, subscriptions, or B2B pricing
              without rewriting the core. Standard patterns: layered API, JWT auth, and typed schemas.
            </p>
          </div>
          <div className="space-y-4 p-8 md:p-12">
            {[
              "React + Next.js App Router storefront",
              "Python FastAPI with SQLAlchemy models",
              "Dark mode with a professional teal / warm-neutral theme",
              "Admin stats, order management, and soft product deletes",
            ].map((line) => (
              <div key={line} className="flex items-start gap-3">
                <span className="mt-1 h-2 w-2 rounded-full bg-accent" />
                <p className="text-sm md:text-base">{line}</p>
              </div>
            ))}
            <Link href="/login" className="btn btn-accent mt-4 inline-flex">
              Try demo accounts
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
