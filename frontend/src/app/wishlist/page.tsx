"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { apiFetch, formatMoney } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import type { WishlistItem } from "@/lib/types";

export default function WishlistPage() {
  const { token, loading } = useAuth();
  const router = useRouter();
  const [items, setItems] = useState<WishlistItem[]>([]);

  useEffect(() => {
    if (!loading && !token) router.replace("/login?next=/wishlist");
  }, [loading, token, router]);

  useEffect(() => {
    if (!token) return;
    apiFetch<WishlistItem[]>("/wishlist", { token }).then(setItems).catch(() => setItems([]));
  }, [token]);

  const remove = async (productId: number) => {
    if (!token) return;
    const next = await apiFetch<WishlistItem[]>(`/wishlist/${productId}`, { method: "DELETE", token });
    setItems(next);
  };

  if (loading || !token) {
    return <div className="container-page py-20 text-muted-foreground">Loading wishlist…</div>;
  }

  return (
    <div className="container-page py-10">
      <h1 className="font-display text-3xl font-semibold">Wishlist</h1>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.length === 0 && (
          <div className="card-surface col-span-full p-10 text-center text-muted-foreground">
            Nothing saved yet.
          </div>
        )}
        {items.map((item) => {
          const img = item.product.images[0]?.url;
          return (
            <div key={item.id} className="card-surface overflow-hidden">
              <div className="relative aspect-[4/3] bg-muted">
                {img && <Image src={img} alt="" fill className="object-cover" sizes="33vw" />}
              </div>
              <div className="space-y-2 p-4">
                <Link href={`/product/${item.product.slug}`} className="font-medium hover:text-primary">
                  {item.product.name}
                </Link>
                <p className="text-sm text-primary">{formatMoney(item.product.price)}</p>
                <button className="btn btn-ghost w-full" onClick={() => remove(item.product.id)}>
                  Remove
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
