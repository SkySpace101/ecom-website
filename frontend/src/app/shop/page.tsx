import Link from "next/link";
import { ProductGrid } from "@/components/product-card";
import { apiFetch } from "@/lib/api";
import type { Category, PaginatedProducts } from "@/lib/types";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function pick(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export const metadata = { title: "Shop" };

export default async function ShopPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const q = pick(params.q) || "";
  const category = pick(params.category) || "";
  const featured = pick(params.featured);
  const sort = pick(params.sort) || "newest";
  const page = Number(pick(params.page) || "1");

  let products: PaginatedProducts = { items: [], total: 0, page: 1, page_size: 12, pages: 1 };
  let categories: Category[] = [];
  try {
    [products, categories] = await Promise.all([
      apiFetch<PaginatedProducts>("/products", {
        query: {
          q,
          category,
          featured: featured === "true" ? true : undefined,
          sort,
          page,
          page_size: 12,
        },
      }),
      apiFetch<Category[]>("/categories"),
    ]);
  } catch {
    /* empty catalog if API is down */
  }

  const makeHref = (overrides: Record<string, string | undefined>) => {
    const next = new URLSearchParams();
    const merged = { q, category, featured, sort, page: String(page), ...overrides };
    Object.entries(merged).forEach(([k, v]) => {
      if (v) next.set(k, v);
    });
    const s = next.toString();
    return s ? `/shop?${s}` : "/shop";
  };

  return (
    <div className="container-page py-10">
      <div className="mb-8">
        <h1 className="font-display text-3xl font-semibold md:text-4xl">Shop</h1>
        <p className="mt-1 text-muted-foreground">
          {products.total} product{products.total === 1 ? "" : "s"}
          {q ? ` for “${q}”` : ""}
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-[240px_1fr]">
        <aside className="card-surface h-fit space-y-5 p-5">
          <div>
            <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
              Categories
            </h2>
            <div className="flex flex-col gap-1">
              <Link
                href={makeHref({ category: undefined, page: "1" })}
                className={`rounded-lg px-3 py-2 text-sm ${!category ? "bg-muted font-medium" : "hover:bg-muted"}`}
              >
                All
              </Link>
              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  href={makeHref({ category: cat.slug, page: "1" })}
                  className={`rounded-lg px-3 py-2 text-sm ${
                    category === cat.slug ? "bg-muted font-medium" : "hover:bg-muted"
                  }`}
                >
                  {cat.name}
                </Link>
              ))}
            </div>
          </div>
          <div>
            <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
              Sort
            </h2>
            <div className="flex flex-col gap-1">
              {[
                ["newest", "Newest"],
                ["price_asc", "Price: Low to High"],
                ["price_desc", "Price: High to Low"],
                ["name", "Name"],
              ].map(([value, label]) => (
                <Link
                  key={value}
                  href={makeHref({ sort: value, page: "1" })}
                  className={`rounded-lg px-3 py-2 text-sm ${
                    sort === value ? "bg-muted font-medium" : "hover:bg-muted"
                  }`}
                >
                  {label}
                </Link>
              ))}
            </div>
          </div>
        </aside>

        <div>
          <ProductGrid products={products.items} />
          {products.pages > 1 && (
            <div className="mt-8 flex items-center justify-center gap-2">
              {Array.from({ length: products.pages }, (_, i) => i + 1).map((p) => (
                <Link
                  key={p}
                  href={makeHref({ page: String(p) })}
                  className={`flex h-9 w-9 items-center justify-center rounded-full text-sm font-medium ${
                    p === products.page
                      ? "bg-primary text-primary-foreground"
                      : "border border-border hover:bg-muted"
                  }`}
                >
                  {p}
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
