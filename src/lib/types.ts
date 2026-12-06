/* =============================================================================
   GLORYBELLE — API Types
   Matches the Django REST API response shapes
   ============================================================================= */

// ── Catalog ──

export interface Category {
  id: number;
  name: string;
  slug: string;
  description: string;
  image: string | null;
  parent: number | null;
  is_active: boolean;
  sort_order: number;
}

export interface ProductImage {
  id: number;
  image: string;
  image_alt: string | null;
  alt_text: string;
  is_primary: boolean;
  sort_order: number;
}

export interface ProductVariant {
  id: number;
  metal: 'gold' | 'rose' | 'silver';
  metal_display: string;
  size: string;
  sku: string;
  price: string;
  price_override: string | null;
  stock_quantity: number;
  available_stock: number;
  is_active: boolean;
}

export interface Product {
  id: number;
  name: string;
  slug: string;
  description: string;
  base_price: string;
  metal: string;
  metal_display: string;
  gem: string;
  gem_display: string;
  purity: string;
  category: Category;
  is_active: boolean;
  is_featured: boolean;
  images: ProductImage[];
  variants: ProductVariant[];
  primary_image: ProductImage | null;
  available_metals: string[];
}

export interface ProductListItem {
  id: number;
  name: string;
  slug: string;
  base_price: string;
  metal: string;
  metal_display: string;
  gem: string;
  gem_display: string;
  category_name: string;
  category_slug: string;
  is_featured: boolean;
  primary_image: string | null;
  hover_image: string | null;
  available_metals: string[];
  min_price: string;
  /** Cheapest / dearest active variant (sent by the list endpoint). */
  price_range?: { min: string; max: string };
}

// ── Pagination ──

export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export interface PublicHeroImage {
  id: number;
  image_url: string;
  alt_text: string;
  sort_order: number;
}

export interface PublicInstagramImage {
  image_url: string;
  alt_text: string;
}

export interface PublicInstagramGrid {
  link: string;
  images: PublicInstagramImage[];
}

// ── Cart ──

export interface CartItem {
  id: number;
  variant: ProductVariant & {
    product_name: string;
    product_slug: string;
    /** Optional image URL — backend's CartItemSerializer may include it. If absent, the UI falls back to /products/{slug}.jpg */
    image_url?: string;
  };
  quantity: number;
  line_total: string;
  reservation_expires_at: string;
}

/** Welcome discount: 10% off ONE unit of the most expensive item. Only for signed-in first-time buyers. */
export interface CartDiscount {
  percent: string;
  amount: string;
  product_name: string;
  unit_price: string;
}

export interface Cart {
  id: number | null;
  items: CartItem[];
  /** Sum of the lines, BEFORE any discount. */
  total: string;
  item_count: number;
  /** null when the customer is a guest or has no discount left. */
  discount?: CartDiscount | null;
  /** What will actually be charged for the goods (total minus discount). */
  total_after_discount?: string;
}

// ── Orders ──

export interface OrderItem {
  id: number;
  product_name: string;
  variant_info: string;
  product_slug?: string;
  quantity: number;
  unit_price: string;
  line_total: string;
  // Present when the backend serializer returns the detailed item shape
  variant_metal_display?: string;
  variant_size?: string;
  sku?: string;
}

export interface Order {
  id: number;
  order_number: string;
  status: 'pending' | 'paid' | 'processing' | 'shipped' | 'delivered' | 'cancelled' | 'refunded';
  total: string;
  email: string;
  items: OrderItem[];
  shipping_name: string;
  shipping_address: string;
  shipping_city: string;
  shipping_postal_code: string;
  shipping_country: string;
  created_at: string;
  // Present when the backend serializer returns the detailed order shape
  status_display?: string;
  /** The order LIST endpoint returns item_count instead of items. */
  item_count?: number;
  discount_percent?: string;
  discount_amount?: string;
  /** The product (one unit) the welcome discount was applied to. */
  discount_product_name?: string;
  has_discount?: boolean;
  subtotal?: string;
  shipping_cost?: string;
  shipping_first_name?: string;
  shipping_last_name?: string;
  shipping_line1?: string;
  shipping_line2?: string;
  shipping_province?: string;
}

// ── Auth ──

export interface User {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
}

export interface Address {
  id: number;
  first_name: string;
  last_name: string;
  line1: string;
  line2: string;
  city: string;
  province: string;
  postal_code: string;
  country: string;
  is_default: boolean;
  created_at: string;
}

export interface AuthTokens {
  access: string;
  refresh: string;
}

// ── Wishlist ──

export interface WishlistItem {
  id: number;
  product: ProductListItem;
  created_at: string;
}

// ── Reviews ──

export interface Review {
  id: number;
  /** "Anna R." — never a username or e-mail address. */
  author: string;
  rating: number;
  title: string;
  body: string;
  verified_purchase: boolean;
  product_name: string;
  product_slug: string;
  created_at: string;
}

export interface ReviewSummary {
  count: number;
  /** Mean of all visible reviews; `null` when there are none. */
  average: number | null;
}

export interface ReviewPage {
  count: number;
  next: string | null;
  results: Review[];
  summary: ReviewSummary;
}

export interface ReviewEligibility {
  can_review: boolean;
  reason: 'already_reviewed' | 'not_purchased' | null;
}

// ── Payments ──

/** Response of POST /api/checkout/ — order + Stripe PaymentIntent in one call. */
export interface CheckoutResponse {
  order: Order;
  client_secret: string;
  payment_intent_id: string;
  idempotent_replay?: boolean;
}

export interface FirstPurchaseDiscount {
  eligible: boolean;
  percent: string;
  message: string;
}

export type EnquiryTopic = 'prodotto' | 'ordine' | 'atelier' | 'altro';
export type AtelierType = 'anelli' | 'collane' | 'orecchini';

export interface EnquirySubmission {
  name: string;
  email: string;
  topic: EnquiryTopic;
  message: string;
  atelier_type?: AtelierType;
  website?: string;
}

export interface EnquirySubmissionResponse {
  message: string;
}

/** One available category / metal / gem combination (/api/products/facets/). */
export interface ProductFacet {
  category: string;
  metal: string;
  gem: string;
  count: number;
  min_price: string;
  max_price: string;
}
