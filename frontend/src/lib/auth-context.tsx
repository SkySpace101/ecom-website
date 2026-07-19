"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { apiFetch } from "@/lib/api";
import type { AuthResponse, CartSummary, User } from "@/lib/types";

const TOKEN_KEY = "meridian_token";

type AuthContextValue = {
  user: User | null;
  token: string | null;
  cart: CartSummary | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (fullName: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  refreshCart: () => Promise<void>;
  refreshUser: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

const emptyCart: CartSummary = {
  items: [],
  subtotal: 0,
  shipping: 0,
  tax: 0,
  total: 0,
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [cart, setCart] = useState<CartSummary | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshCart = useCallback(async (authToken?: string | null) => {
    const t = authToken ?? token;
    if (!t) {
      setCart(null);
      return;
    }
    try {
      const data = await apiFetch<CartSummary>("/cart", { token: t });
      setCart(data);
    } catch {
      setCart(emptyCart);
    }
  }, [token]);

  const applyAuth = useCallback(
    async (data: AuthResponse) => {
      localStorage.setItem(TOKEN_KEY, data.access_token);
      setToken(data.access_token);
      setUser(data.user);
      await refreshCart(data.access_token);
    },
    [refreshCart],
  );

  const refreshUser = useCallback(async () => {
    const stored = localStorage.getItem(TOKEN_KEY);
    if (!stored) {
      setUser(null);
      setToken(null);
      setCart(null);
      setLoading(false);
      return;
    }
    try {
      setToken(stored);
      const me = await apiFetch<User>("/auth/me", { token: stored });
      setUser(me);
      await refreshCart(stored);
    } catch {
      localStorage.removeItem(TOKEN_KEY);
      setUser(null);
      setToken(null);
      setCart(null);
    } finally {
      setLoading(false);
    }
  }, [refreshCart]);

  useEffect(() => {
    void refreshUser();
  }, [refreshUser]);

  const login = useCallback(
    async (email: string, password: string) => {
      const data = await apiFetch<AuthResponse>("/auth/login", {
        body: { email, password },
      });
      await applyAuth(data);
    },
    [applyAuth],
  );

  const register = useCallback(
    async (fullName: string, email: string, password: string) => {
      const data = await apiFetch<AuthResponse>("/auth/register", {
        body: { full_name: fullName, email, password },
      });
      await applyAuth(data);
    },
    [applyAuth],
  );

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    setUser(null);
    setToken(null);
    setCart(null);
  }, []);

  const value = useMemo(
    () => ({
      user,
      token,
      cart,
      loading,
      login,
      register,
      logout,
      refreshCart: () => refreshCart(),
      refreshUser,
    }),
    [user, token, cart, loading, login, register, logout, refreshCart, refreshUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
