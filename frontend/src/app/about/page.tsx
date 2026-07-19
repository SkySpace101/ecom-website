export const metadata = { title: "About" };

export default function AboutPage() {
  return (
    <div className="container-page max-w-3xl py-14">
      <p className="text-sm font-semibold uppercase tracking-[0.16em] text-primary">About Meridian</p>
      <h1 className="mt-2 font-display text-4xl font-semibold">A calm foundation for any storefront</h1>
      <div className="mt-6 space-y-4 leading-relaxed text-muted-foreground">
        <p>
          Meridian is a general-purpose ecommerce starter: catalog browsing, search and filters,
          cart and checkout, reviews, wishlist, addresses, order history, and an admin console.
        </p>
        <p>
          The storefront uses React and Next.js. The API is Python FastAPI with SQLAlchemy models
          and JWT auth. Swap SQLite for Postgres, plug in a payment provider at the checkout boundary,
          and add domain modules (subscriptions, B2B pricing, multi-warehouse stock) without rewriting the core.
        </p>
        <p>
          The visual system follows 2026 ecommerce color guidance: warm Cloud Dancer neutrals,
          transformative teal as the brand primary, and a persimmon accent for high-intent actions —
          with a first-class dark mode.
        </p>
      </div>
    </div>
  );
}
