"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import type { Address } from "@/lib/types";

const emptyAddress = {
  line1: "",
  line2: "",
  city: "",
  state: "",
  postal_code: "",
  country: "United States",
  is_default: true,
};

export default function AccountPage() {
  const { user, token, loading, logout } = useAuth();
  const router = useRouter();
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [form, setForm] = useState(emptyAddress);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!loading && !user) router.replace("/login?next=/account");
  }, [loading, user, router]);

  useEffect(() => {
    if (!token) return;
    apiFetch<Address[]>("/addresses", { token })
      .then(setAddresses)
      .catch(() => undefined);
  }, [token]);

  const saveAddress = async (e: FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setError("");
    try {
      const created = await apiFetch<Address>("/addresses", { token, body: form });
      setAddresses((prev) => [...prev, created]);
      setForm(emptyAddress);
      setMessage("Address saved");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save address");
    }
  };

  if (loading || !user) {
    return <div className="container-page py-20 text-muted-foreground">Loading account…</div>;
  }

  return (
    <div className="container-page py-10">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold">Account</h1>
          <p className="mt-1 text-muted-foreground">
            {user.full_name} · {user.email}
            {user.role === "admin" ? " · Admin" : ""}
          </p>
        </div>
        <div className="flex gap-2">
          <Link href="/orders" className="btn btn-ghost">
            Orders
          </Link>
          {user.role === "admin" && (
            <Link href="/admin" className="btn btn-primary">
              Admin
            </Link>
          )}
          <button className="btn btn-ghost" onClick={logout}>
            Sign out
          </button>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        <div className="card-surface p-5">
          <h2 className="font-semibold">Saved addresses</h2>
          <div className="mt-4 space-y-3">
            {addresses.length === 0 && (
              <p className="text-sm text-muted-foreground">No addresses yet.</p>
            )}
            {addresses.map((a) => (
              <div key={a.id} className="rounded-xl border border-border p-3 text-sm">
                {a.line1}
                {a.line2 ? `, ${a.line2}` : ""}
                <br />
                {a.city}, {a.state} {a.postal_code}
                <br />
                {a.country}
                {a.is_default && (
                  <span className="ml-2 rounded-full bg-muted px-2 py-0.5 text-xs">Default</span>
                )}
              </div>
            ))}
          </div>
        </div>

        <form onSubmit={saveAddress} className="card-surface space-y-3 p-5">
          <h2 className="font-semibold">Add address</h2>
          {(
            [
              ["line1", "Address line 1"],
              ["line2", "Address line 2"],
              ["city", "City"],
              ["state", "State"],
              ["postal_code", "Postal code"],
              ["country", "Country"],
            ] as const
          ).map(([key, label]) => (
            <div key={key}>
              <label className="label">{label}</label>
              <input
                className="input"
                required={key !== "line2"}
                value={form[key]}
                onChange={(e) => setForm({ ...form, [key]: e.target.value })}
              />
            </div>
          ))}
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.is_default}
              onChange={(e) => setForm({ ...form, is_default: e.target.checked })}
            />
            Set as default
          </label>
          {message && <p className="text-sm text-success">{message}</p>}
          {error && <p className="text-sm text-danger">{error}</p>}
          <button className="btn btn-primary" type="submit">
            Save address
          </button>
        </form>
      </div>
    </div>
  );
}
