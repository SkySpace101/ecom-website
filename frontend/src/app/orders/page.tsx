"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { apiFetch, formatMoney } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import type { Order } from "@/lib/types";

export default function OrdersPage() {
  const { token, loading } = useAuth();
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!loading && !token) router.replace("/login?next=/orders");
  }, [loading, token, router]);

  useEffect(() => {
    if (!token) return;
    apiFetch<Order[]>("/orders", { token })
      .then(setOrders)
      .catch((e) => setError(e instanceof Error ? e.message : "Failed to load orders"));
  }, [token]);

  if (loading || !token) {
    return <div className="container-page py-20 text-muted-foreground">Loading orders…</div>;
  }

  return (
    <div className="container-page py-10">
      <h1 className="font-display text-3xl font-semibold">Orders</h1>
      {error && <p className="mt-2 text-sm text-danger">{error}</p>}
      <div className="mt-8 space-y-4">
        {orders.length === 0 && (
          <div className="card-surface p-10 text-center text-muted-foreground">
            No orders yet.{" "}
            <Link href="/shop" className="text-primary hover:underline">
              Start shopping
            </Link>
          </div>
        )}
        {orders.map((order) => (
          <div key={order.id} className="card-surface p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-semibold">Order #{order.id}</p>
                <p className="text-sm text-muted-foreground">
                  {new Date(order.created_at).toLocaleString()} ·{" "}
                  <span className="capitalize">{order.status}</span>
                </p>
              </div>
              <p className="font-semibold text-primary">{formatMoney(order.total)}</p>
            </div>
            <ul className="mt-3 space-y-1 text-sm text-muted-foreground">
              {order.items.map((item) => (
                <li key={item.id}>
                  {item.product_name} × {item.quantity} — {formatMoney(item.unit_price * item.quantity)}
                </li>
              ))}
            </ul>
            <p className="mt-3 text-xs text-muted-foreground">{order.shipping_address}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
