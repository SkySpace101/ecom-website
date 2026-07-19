"use client";

import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Heart, Minus, Plus, Star } from "lucide-react";
import { apiFetch, formatMoney } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import type { Product, Review } from "@/lib/types";

export default function ProductPage() {
  const { slug } = useParams<{ slug: string }>();
  const { token, refreshCart } = useAuth();
  const router = useRouter();
  const [product, setProduct] = useState<Product | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [qty, setQty] = useState(1);
  const [activeImage, setActiveImage] = useState(0);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [reviewForm, setReviewForm] = useState({ rating: 5, title: "", body: "" });

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const p = await apiFetch<Product>(`/products/${slug}`);
        if (cancelled) return;
        setProduct(p);
        const r = await apiFetch<Review[]>(`/products/${p.id}/reviews`);
        if (!cancelled) setReviews(r);
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : "Failed to load product");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [slug]);

  const addToCart = async () => {
    if (!token) {
      router.push(`/login?next=/product/${slug}`);
      return;
    }
    if (!product) return;
    try {
      await apiFetch("/cart/items", { body: { product_id: product.id, quantity: qty }, token });
      await refreshCart();
      setMessage("Added to cart");
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not add to cart");
    }
  };

  const addWishlist = async () => {
    if (!token || !product) {
      router.push(`/login?next=/product/${slug}`);
      return;
    }
    try {
      await apiFetch(`/wishlist/${product.id}`, { method: "POST", token });
      setMessage("Saved to wishlist");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not update wishlist");
    }
  };

  const submitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !product) {
      router.push(`/login?next=/product/${slug}`);
      return;
    }
    try {
      const review = await apiFetch<Review>(`/products/${product.id}/reviews`, {
        body: reviewForm,
        token,
      });
      setReviews((prev) => [review, ...prev]);
      setReviewForm({ rating: 5, title: "", body: "" });
      setMessage("Review submitted");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not submit review");
    }
  };

  if (loading) {
    return <div className="container-page py-20 text-muted-foreground">Loading product…</div>;
  }
  if (!product) {
    return (
      <div className="container-page py-20">
        <p className="text-danger">{error || "Product not found"}</p>
        <Link href="/shop" className="btn btn-primary mt-4">
          Back to shop
        </Link>
      </div>
    );
  }

  const image = product.images[activeImage]?.url || product.images[0]?.url;

  return (
    <div className="container-page py-10">
      <div className="grid gap-10 lg:grid-cols-2">
        <div>
          <div className="relative aspect-square overflow-hidden rounded-2xl border border-border bg-muted">
            {image && (
              <Image src={image} alt={product.name} fill className="object-cover" sizes="50vw" priority />
            )}
          </div>
          {product.images.length > 1 && (
            <div className="mt-3 flex gap-2">
              {product.images.map((img, i) => (
                <button
                  key={img.id}
                  onClick={() => setActiveImage(i)}
                  className={`relative h-16 w-16 overflow-hidden rounded-xl border ${
                    i === activeImage ? "border-primary" : "border-border"
                  }`}
                >
                  <Image src={img.url} alt="" fill className="object-cover" sizes="64px" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          {product.brand && (
            <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
              {product.brand}
            </p>
          )}
          <h1 className="mt-1 font-display text-3xl font-semibold md:text-4xl">{product.name}</h1>
          <div className="mt-3 flex items-center gap-3">
            <p className="text-2xl font-semibold text-primary">{formatMoney(product.price)}</p>
            {product.compare_at_price && product.compare_at_price > product.price && (
              <p className="text-muted-foreground line-through">{formatMoney(product.compare_at_price)}</p>
            )}
          </div>
          {product.avg_rating != null && (
            <p className="mt-2 inline-flex items-center gap-1 text-sm text-muted-foreground">
              <Star size={14} className="fill-warning text-warning" />
              {product.avg_rating.toFixed(1)} · {product.review_count} reviews
            </p>
          )}
          <p className="mt-5 leading-relaxed text-muted-foreground">{product.description}</p>
          <p className="mt-4 text-sm">
            {product.stock > 0 ? (
              <span className="text-success">{product.stock} in stock</span>
            ) : (
              <span className="text-danger">Out of stock</span>
            )}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center rounded-full border border-border">
              <button
                className="p-2"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
              >
                <Minus size={16} />
              </button>
              <span className="w-10 text-center text-sm font-semibold">{qty}</span>
              <button
                className="p-2"
                onClick={() => setQty((q) => Math.min(product.stock, q + 1))}
                aria-label="Increase quantity"
              >
                <Plus size={16} />
              </button>
            </div>
            <button className="btn btn-primary" onClick={addToCart} disabled={product.stock < 1}>
              Add to cart
            </button>
            <button className="btn btn-ghost" onClick={addWishlist}>
              <Heart size={16} /> Wishlist
            </button>
          </div>
          {message && <p className="mt-3 text-sm text-success">{message}</p>}
          {error && <p className="mt-3 text-sm text-danger">{error}</p>}
        </div>
      </div>

      <section className="mt-14 grid gap-8 lg:grid-cols-2">
        <div>
          <h2 className="font-display text-2xl font-semibold">Reviews</h2>
          <div className="mt-4 space-y-3">
            {reviews.length === 0 && (
              <p className="text-sm text-muted-foreground">No reviews yet. Be the first.</p>
            )}
            {reviews.map((r) => (
              <div key={r.id} className="card-surface p-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-medium">{r.user.full_name}</p>
                  <span className="inline-flex items-center gap-1 text-sm">
                    <Star size={12} className="fill-warning text-warning" /> {r.rating}
                  </span>
                </div>
                {r.title && <p className="mt-1 text-sm font-semibold">{r.title}</p>}
                {r.body && <p className="mt-1 text-sm text-muted-foreground">{r.body}</p>}
              </div>
            ))}
          </div>
        </div>
        <form onSubmit={submitReview} className="card-surface h-fit space-y-3 p-5">
          <h3 className="font-semibold">Write a review</h3>
          <div>
            <label className="label">Rating</label>
            <select
              className="input"
              value={reviewForm.rating}
              onChange={(e) => setReviewForm({ ...reviewForm, rating: Number(e.target.value) })}
            >
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n} value={n}>
                  {n} stars
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Title</label>
            <input
              className="input"
              value={reviewForm.title}
              onChange={(e) => setReviewForm({ ...reviewForm, title: e.target.value })}
            />
          </div>
          <div>
            <label className="label">Review</label>
            <textarea
              className="input min-h-28"
              value={reviewForm.body}
              onChange={(e) => setReviewForm({ ...reviewForm, body: e.target.value })}
            />
          </div>
          <button className="btn btn-primary" type="submit">
            Submit review
          </button>
        </form>
      </section>
    </div>
  );
}
