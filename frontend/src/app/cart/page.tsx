"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Trash2 } from "lucide-react";
import { apiFetch, formatMoney } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import type { CartSummary } from "@/lib/types";

export default function CartPage() {
  const { token, cart, refreshCart, loading } = useAuth();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!loading && !token) router.replace("/login?next=/cart");
  }, [loading, token, router]);

  const updateQty = async (itemId: number, quantity: number) => {
    if (!token) return;
    setBusy(true);
    try {
      await apiFetch<CartSummary>(`/cart/items/${itemId}?quantity=${quantity}`, {
        method: "PATCH",
        token,
      });
      await refreshCart();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Update failed");
    } finally {
      setBusy(false);
    }
  };

  const removeItem = async (itemId: number) => {
    if (!token) return;
    setBusy(true);
    try {
      await apiFetch(`/cart/items/${itemId}`, { method: "DELETE", token });
      await refreshCart();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Remove failed");
    } finally {
      setBusy(false);
    }
  };

  if (loading || !token) {
    return <div className="container-page py-20 text-muted-foreground">Loading cart…</div>;
  }

  const items = cart?.items ?? [];

  return (
    <div className="container-page py-10">
      <h1 className="font-display text-3xl font-semibold">Your cart</h1>
      {error && <p className="mt-2 text-sm text-danger">{error}</p>}

      {items.length === 0 ? (
        <div className="card-surface mt-8 p-10 text-center">
          <p className="text-muted-foreground">Your cart is empty.</p>
          <Link href="/shop" className="btn btn-primary mt-4 inline-flex">
            Continue shopping
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_320px]">
          <div className="space-y-3">
            {items.map((item) => {
              const img = item.product.images[0]?.url;
              return (
                <div key={item.id} className="card-surface flex gap-4 p-4">
                  <div className="relative h-24 w-20 overflow-hidden rounded-xl bg-muted">
                    {img && <Image src={img} alt="" fill className="object-cover" sizes="80px" />}
                  </div>
                  <div className="flex flex-1 flex-col">
                    <Link href={`/product/${item.product.slug}`} className="font-medium hover:text-primary">
                      {item.product.name}
                    </Link>
                    <p className="text-sm text-muted-foreground">{formatMoney(item.product.price)}</p>
                    <div className="mt-auto flex items-center gap-3">
                      <select
                        className="input w-20 py-1.5"
                        value={item.quantity}
                        disabled={busy}
                        onChange={(e) => updateQty(item.id, Number(e.target.value))}
                      >
                        {Array.from({ length: Math.min(10, item.product.stock) }, (_, i) => i + 1).map((n) => (
                          <option key={n} value={n}>
                            {n}
                          </option>
                        ))}
                      </select>
                      <button
                        className="rounded-full p-2 text-danger hover:bg-muted"
                        onClick={() => removeItem(item.id)}
                        disabled={busy}
                        aria-label="Remove"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                  <p className="font-semibold">{formatMoney(item.product.price * item.quantity)}</p>
                </div>
              );
            })}
          </div>

          <aside className="card-surface h-fit space-y-3 p-5">
            <h2 className="font-semibold">Order summary</h2>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Subtotal</span>
              <span>{formatMoney(cart?.subtotal ?? 0)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Shipping</span>
              <span>{formatMoney(cart?.shipping ?? 0)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Tax</span>
              <span>{formatMoney(cart?.tax ?? 0)}</span>
            </div>
            <div className="flex justify-between border-t border-border pt-3 font-semibold">
              <span>Total</span>
              <span>{formatMoney(cart?.total ?? 0)}</span>
            </div>
            <Link href="/checkout" className="btn btn-accent w-full">
              Checkout
            </Link>
          </aside>
        </div>
      )}
    </div>
  );
}
