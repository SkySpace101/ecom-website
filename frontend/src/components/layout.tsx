"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Heart,
  Menu,
  Moon,
  Search,
  ShoppingBag,
  Sun,
  UserRound,
  X,
} from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { useTheme } from "@/lib/theme-context";
import { cn } from "@/lib/api";

const links = [
  { href: "/shop", label: "Shop" },
  { href: "/shop?featured=true", label: "Featured" },
  { href: "/about", label: "About" },
];

export function Navbar() {
  const { user, cart, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const cartCount = cart?.items.reduce((sum, item) => sum + item.quantity, 0) ?? 0;

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const onSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    router.push(q ? `/shop?q=${encodeURIComponent(q)}` : "/shop");
  };

  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-background/85 backdrop-blur-md">
      <div className="container-page flex h-16 items-center gap-3">
        <button
          className="rounded-full p-2 hover:bg-muted lg:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-label="Toggle menu"
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>

        <Link href="/" className="font-display text-xl font-semibold tracking-tight text-primary">
          Meridian
        </Link>

        <nav className="ml-4 hidden items-center gap-1 lg:flex">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "rounded-full px-3 py-1.5 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground",
                pathname.startsWith(link.href.split("?")[0]) && "bg-muted text-foreground",
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <form onSubmit={onSearch} className="ml-auto hidden max-w-sm flex-1 md:flex">
          <div className="relative w-full">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search products…"
              className="input pl-9"
            />
          </div>
        </form>

        <div className="ml-auto flex items-center gap-1 md:ml-2">
          <button
            onClick={toggleTheme}
            className="rounded-full p-2 hover:bg-muted"
            aria-label="Toggle theme"
          >
            {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <Link href="/wishlist" className="rounded-full p-2 hover:bg-muted" aria-label="Wishlist">
            <Heart size={18} />
          </Link>
          <Link href="/cart" className="relative rounded-full p-2 hover:bg-muted" aria-label="Cart">
            <ShoppingBag size={18} />
            {cartCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[10px] font-bold text-accent-foreground">
                {cartCount}
              </span>
            )}
          </Link>
          {user ? (
            <div className="relative group">
              <Link
                href="/account"
                className="flex items-center gap-1 rounded-full p-2 hover:bg-muted"
                aria-label="Account"
              >
                <UserRound size={18} />
              </Link>
              <div className="invisible absolute right-0 top-full z-50 mt-1 w-44 rounded-xl border border-border bg-card p-2 opacity-0 shadow-lg transition group-hover:visible group-hover:opacity-100">
                <p className="truncate px-2 py-1 text-xs text-muted-foreground">{user.full_name}</p>
                <Link href="/account" className="block rounded-lg px-2 py-1.5 text-sm hover:bg-muted">
                  Account
                </Link>
                <Link href="/orders" className="block rounded-lg px-2 py-1.5 text-sm hover:bg-muted">
                  Orders
                </Link>
                {user.role === "admin" && (
                  <Link href="/admin" className="block rounded-lg px-2 py-1.5 text-sm hover:bg-muted">
                    Admin
                  </Link>
                )}
                <button
                  onClick={logout}
                  className="block w-full rounded-lg px-2 py-1.5 text-left text-sm text-danger hover:bg-muted"
                >
                  Sign out
                </button>
              </div>
            </div>
          ) : (
            <Link href="/login" className="btn btn-primary ml-1 px-3 py-1.5 text-sm">
              Sign in
            </Link>
          )}
        </div>
      </div>

      {open && (
        <div className="border-t border-border bg-background px-4 py-3 lg:hidden">
          <form onSubmit={onSearch} className="mb-3">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search products…"
              className="input"
            />
          </form>
          <div className="flex flex-col gap-1">
            {links.map((link) => (
              <Link key={link.href} href={link.href} className="rounded-lg px-3 py-2 hover:bg-muted">
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}

export function Footer() {
  return (
    <footer className="mt-auto border-t border-border bg-card">
      <div className="container-page grid gap-8 py-12 md:grid-cols-4">
        <div className="md:col-span-2">
          <div className="mb-3 flex items-center gap-2">
            <Image
              src="/brand-mark.svg"
              alt=""
              width={28}
              height={28}
              className="rounded-md"
            />
            <span className="font-display text-lg font-semibold text-primary">Meridian</span>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
            A general-purpose commerce platform for modern brands. Calm teal surfaces,
            warm neutrals, and a stack you can extend for any catalog vertical.
          </p>
        </div>
        <div>
          <h4 className="mb-3 text-sm font-semibold">Shop</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li><Link href="/shop" className="hover:text-foreground">All products</Link></li>
            <li><Link href="/shop?featured=true" className="hover:text-foreground">Featured</Link></li>
            <li><Link href="/cart" className="hover:text-foreground">Cart</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="mb-3 text-sm font-semibold">Company</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li><Link href="/about" className="hover:text-foreground">About</Link></li>
            <li><Link href="/account" className="hover:text-foreground">Account</Link></li>
            <li><a href="http://127.0.0.1:8000/docs" className="hover:text-foreground">API docs</a></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-border py-4 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} Meridian Commerce. Built for extensibility.
      </div>
    </footer>
  );
}
