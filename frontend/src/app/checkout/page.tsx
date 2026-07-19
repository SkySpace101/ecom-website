"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { apiFetch, formatMoney } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import type { Address, Order } from "@/lib/types";

export default function CheckoutPage() {
  const { token, cart, refreshCart, loading } = useAuth();
  const router = useRouter();
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [addressId, setAddressId] = useState<number | null>(null);
  const [manualAddress, setManualAddress] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [order, setOrder] = useState<Order | null>(null);

  useEffect(() => {
    if (!loading && !token) router.replace("/login?next=/checkout");
  }, [loading, token, router]);

  useEffect(() => {
    if (!token) return;
    apiFetch<Address[]>("/addresses", { token })
      .then((list) => {
        setAddresses(list);
        const def = list.find((a) => a.is_default) || list[0];
        if (def) setAddressId(def.id);
      })
      .catch(() => undefined);
  }, [token]);

  const placeOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setBusy(true);
    setError("");
    try {
      const created = await apiFetch<Order>("/orders/checkout", {
        token,
        body: {
          address_id: addressId,
          shipping_address: addressId ? null : manualAddress,
        },
      });
      setOrder(created);
      await refreshCart();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Checkout failed");
    } finally {
      setBusy(false);
    }
  };

  if (loading || !token) {
    return <div className="container-page py-20 text-muted-foreground">Preparing checkout…</div>;
  }

  if (order) {
    return (
      <div className="container-page py-16">
        <div className="card-surface mx-auto max-w-lg p-8 text-center">
          <p className="text-sm font-semibold uppercase tracking-wide text-success">Order confirmed</p>
          <h1 className="mt-2 font-display text-3xl font-semibold">Thanks for your order</h1>
          <p className="mt-2 text-muted-foreground">
            Order #{order.id} · {formatMoney(order.total)}
          </p>
          <p className="mt-4 text-sm text-muted-foreground">{order.shipping_address}</p>
          <div className="mt-6 flex justify-center gap-3">
            <Link href="/orders" className="btn btn-primary">
              View orders
            </Link>
            <Link href="/shop" className="btn btn-ghost">
              Keep shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!cart?.items.length) {
    return (
      <div className="container-page py-16 text-center">
        <p className="text-muted-foreground">Nothing to check out.</p>
        <Link href="/shop" className="btn btn-primary mt-4 inline-flex">
          Shop now
        </Link>
      </div>
    );
  }

  return (
    <div className="container-page py-10">
      <h1 className="font-display text-3xl font-semibold">Checkout</h1>
      <form onSubmit={placeOrder} className="mt-8 grid gap-8 lg:grid-cols-[1fr_320px]">
        <div className="card-surface space-y-4 p-5">
          <h2 className="font-semibold">Shipping</h2>
          {addresses.length > 0 && (
            <div className="space-y-2">
              {addresses.map((a) => (
                <label
                  key={a.id}
                  className={`flex cursor-pointer gap-3 rounded-xl border p-3 ${
                    addressId === a.id ? "border-primary bg-muted/60" : "border-border"
                  }`}
                >
                  <input
                    type="radio"
                    name="address"
                    checked={addressId === a.id}
                    onChange={() => setAddressId(a.id)}
                  />
                  <span className="text-sm">
                    {a.line1}
                    {a.line2 ? `, ${a.line2}` : ""}, {a.city}, {a.state} {a.postal_code}, {a.country}
                  </span>
                </label>
              ))}
              <button
                type="button"
                className="text-sm text-primary hover:underline"
                onClick={() => setAddressId(null)}
              >
                Use a different address
              </button>
            </div>
          )}
          {addressId === null && (
            <div>
              <label className="label">Shipping address</label>
              <textarea
                className="input min-h-24"
                required
                value={manualAddress}
                onChange={(e) => setManualAddress(e.target.value)}
                placeholder="Street, city, state, postal code, country"
              />
            </div>
          )}
          <p className="rounded-xl bg-accent-soft p-3 text-sm text-muted-foreground">
            Demo mode: payment is simulated as successful. Swap in Stripe/Razorpay at the checkout service boundary.
          </p>
          {error && <p className="text-sm text-danger">{error}</p>}
        </div>

        <aside className="card-surface h-fit space-y-3 p-5">
          <h2 className="font-semibold">Summary</h2>
          {cart.items.map((item) => (
            <div key={item.id} className="flex justify-between text-sm">
              <span className="text-muted-foreground">
                {item.product.name} × {item.quantity}
              </span>
              <span>{formatMoney(item.product.price * item.quantity)}</span>
            </div>
          ))}
          <div className="flex justify-between border-t border-border pt-3 text-sm">
            <span>Shipping</span>
            <span>{formatMoney(cart.shipping)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span>Tax</span>
            <span>{formatMoney(cart.tax)}</span>
          </div>
          <div className="flex justify-between font-semibold">
            <span>Total</span>
            <span>{formatMoney(cart.total)}</span>
          </div>
          <button className="btn btn-accent w-full" disabled={busy} type="submit">
            {busy ? "Placing order…" : "Place order"}
          </button>
        </aside>
      </form>
    </div>
  );
}
