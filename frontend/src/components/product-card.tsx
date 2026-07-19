"use client";

import Image from "next/image";
import Link from "next/link";
import { Star } from "lucide-react";
import { formatMoney } from "@/lib/api";
import type { Product } from "@/lib/types";

export function ProductCard({ product }: { product: Product }) {
  const image = product.images[0]?.url;
  const discount =
    product.compare_at_price && product.compare_at_price > product.price
      ? Math.round((1 - product.price / product.compare_at_price) * 100)
      : null;

  return (
    <Link
      href={`/product/${product.slug}`}
      className="card-surface group flex flex-col overflow-hidden transition hover:-translate-y-0.5"
    >
      <div className="relative aspect-[4/5] overflow-hidden bg-muted">
        {image ? (
          <Image
            src={image}
            alt={product.name}
            fill
            sizes="(max-width:768px) 50vw, 25vw"
            className="object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
            No image
          </div>
        )}
        {discount && (
          <span className="absolute left-3 top-3 rounded-full bg-accent px-2 py-0.5 text-xs font-semibold text-accent-foreground">
            -{discount}%
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1 p-4">
        {product.brand && (
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            {product.brand}
          </p>
        )}
        <h3 className="line-clamp-2 font-medium leading-snug">{product.name}</h3>
        <div className="mt-auto flex items-end justify-between pt-2">
          <div>
            <p className="font-semibold text-primary">{formatMoney(product.price)}</p>
            {product.compare_at_price && product.compare_at_price > product.price && (
              <p className="text-xs text-muted-foreground line-through">
                {formatMoney(product.compare_at_price)}
              </p>
            )}
          </div>
          {product.avg_rating != null && (
            <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
              <Star size={12} className="fill-warning text-warning" />
              {product.avg_rating.toFixed(1)}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}

export function ProductGrid({ products }: { products: Product[] }) {
  if (!products.length) {
    return (
      <div className="card-surface p-10 text-center text-muted-foreground">
        No products match your filters.
      </div>
    );
  }
  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 lg:gap-6">
      {products.map((p) => (
        <ProductCard key={p.id} product={p} />
      ))}
    </div>
  );
}
