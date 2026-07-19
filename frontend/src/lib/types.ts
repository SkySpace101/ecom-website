export type UserRole = "customer" | "admin";
export type OrderStatus = "pending" | "paid" | "shipped" | "delivered" | "cancelled";

export interface User {
  id: number;
  email: string;
  full_name: string;
  role: UserRole;
  created_at: string;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  description?: string | null;
  parent_id?: number | null;
}

export interface ProductImage {
  id: number;
  url: string;
  alt_text?: string | null;
  sort_order: number;
}

export interface Product {
  id: number;
  name: string;
  slug: string;
  description: string;
  price: number;
  compare_at_price?: number | null;
  sku?: string | null;
  stock: number;
  is_active: boolean;
  is_featured: boolean;
  brand?: string | null;
  category_id?: number | null;
  created_at: string;
  images: ProductImage[];
  avg_rating?: number | null;
  review_count: number;
}

export interface PaginatedProducts {
  items: Product[];
  total: number;
  page: number;
  page_size: number;
  pages: number;
}

export interface CartItem {
  id: number;
  quantity: number;
  product: Product;
}

export interface CartSummary {
  items: CartItem[];
  subtotal: number;
  shipping: number;
  tax: number;
  total: number;
}

export interface Address {
  id: number;
  line1: string;
  line2?: string | null;
  city: string;
  state: string;
  postal_code: string;
  country: string;
  is_default: boolean;
}

export interface OrderItem {
  id: number;
  product_id?: number | null;
  product_name: string;
  unit_price: number;
  quantity: number;
}

export interface Order {
  id: number;
  status: OrderStatus;
  subtotal: number;
  shipping: number;
  tax: number;
  total: number;
  shipping_address: string;
  created_at: string;
  items: OrderItem[];
}

export interface Review {
  id: number;
  rating: number;
  title?: string | null;
  body?: string | null;
  created_at: string;
  user: User;
}

export interface WishlistItem {
  id: number;
  product: Product;
}

export interface AdminStats {
  users: number;
  products: number;
  orders: number;
  revenue: number;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
  user: User;
}
