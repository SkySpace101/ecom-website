"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch, formatMoney } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import type { AdminStats, Order, OrderStatus } from "@/lib/types";

const statuses: OrderStatus[] = ["pending", "paid", "shipped", "delivered", "cancelled"];

export default function AdminPage() {
  const { user, token, loading } = useAuth();
  const router = useRouter();
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [productForm, setProductForm] = useState({
    name: "",
    slug: "",
    description: "",
    price: "29.00",
    stock: "20",
    brand: "",
    image_url: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&q=80",
  });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace("/login?next=/admin");
      return;
    }
    if (user.role !== "admin") {
      router.replace("/account");
    }
  }, [loading, user, router]);

  useEffect(() => {
    if (!token || user?.role !== "admin") return;
    Promise.all([
      apiFetch<AdminStats>("/admin/stats", { token }),
      apiFetch<Order[]>("/orders/admin/all", { token }),
    ])
      .then(([s, o]) => {
        setStats(s);
        setOrders(o);
      })
      .catch((e) => setError(e instanceof Error ? e.message : "Failed to load admin data"));
  }, [token, user]);

  const updateStatus = async (orderId: number, status: OrderStatus) => {
    if (!token) return;
    const updated = await apiFetch<Order>(`/orders/${orderId}/status`, {
      method: "PATCH",
      token,
      body: { status },
    });
    setOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)));
  };

  const createProduct = async (e: FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setError("");
    try {
      await apiFetch("/products", {
        token,
        body: {
          name: productForm.name,
          slug: productForm.slug || productForm.name.toLowerCase().replace(/\s+/g, "-"),
          description: productForm.description,
          price: Number(productForm.price),
          stock: Number(productForm.stock),
          brand: productForm.brand || null,
          image_urls: productForm.image_url ? [productForm.image_url] : [],
          is_active: true,
          is_featured: false,
        },
      });
      setMessage("Product created");
      setProductForm({
        name: "",
        slug: "",
        description: "",
        price: "29.00",
        stock: "20",
        brand: "",
        image_url: productForm.image_url,
      });
      const s = await apiFetch<AdminStats>("/admin/stats", { token });
      setStats(s);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create product");
    }
  };

  if (loading || !user || user.role !== "admin") {
    return <div className="container-page py-20 text-muted-foreground">Loading admin…</div>;
  }

  return (
    <div className="container-page py-10">
      <h1 className="font-display text-3xl font-semibold">Admin dashboard</h1>
      <p className="mt-1 text-muted-foreground">Manage catalog health and fulfillment.</p>

      {stats && (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ["Users", stats.users],
            ["Active products", stats.products],
            ["Orders", stats.orders],
            ["Revenue", formatMoney(stats.revenue)],
          ].map(([label, value]) => (
            <div key={label as string} className="card-surface p-5">
              <p className="text-sm text-muted-foreground">{label}</p>
              <p className="mt-1 font-display text-2xl font-semibold">{value}</p>
            </div>
          ))}
        </div>
      )}

      <div className="mt-10 grid gap-8 lg:grid-cols-2">
        <form onSubmit={createProduct} className="card-surface space-y-3 p-5">
          <h2 className="font-semibold">Quick add product</h2>
          {(
            [
              ["name", "Name"],
              ["slug", "Slug (optional)"],
              ["brand", "Brand"],
              ["price", "Price"],
              ["stock", "Stock"],
              ["image_url", "Image URL"],
            ] as const
          ).map(([key, label]) => (
            <div key={key}>
              <label className="label">{label}</label>
              <input
                className="input"
                required={key === "name" || key === "price" || key === "stock"}
                value={productForm[key]}
                onChange={(e) => setProductForm({ ...productForm, [key]: e.target.value })}
              />
            </div>
          ))}
          <div>
            <label className="label">Description</label>
            <textarea
              className="input min-h-24"
              value={productForm.description}
              onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
            />
          </div>
          {message && <p className="text-sm text-success">{message}</p>}
          {error && <p className="text-sm text-danger">{error}</p>}
          <button className="btn btn-primary" type="submit">
            Create product
          </button>
        </form>

        <div className="card-surface p-5">
          <h2 className="font-semibold">Recent orders</h2>
          <div className="mt-4 space-y-3">
            {orders.length === 0 && <p className="text-sm text-muted-foreground">No orders yet.</p>}
            {orders.slice(0, 12).map((order) => (
              <div key={order.id} className="rounded-xl border border-border p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-medium">#{order.id}</p>
                    <p className="text-xs text-muted-foreground">{formatMoney(order.total)}</p>
                  </div>
                  <select
                    className="input w-auto py-1.5 text-sm"
                    value={order.status}
                    onChange={(e) => updateStatus(order.id, e.target.value as OrderStatus)}
                  >
                    {statuses.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
