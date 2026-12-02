import { adminApi } from '@/lib/adminApi';
import type { PaginatedResponse } from '@/lib/types';

export type OrderStatus =
  | 'pending'
  | 'paid'
  | 'processing'
  | 'shipped'
  | 'delivered'
  | 'cancelled'
  | 'refunded';

export interface AdminOrderItem {
  id: number;
  product_name: string;
  variant_info: string;
  variant_metal_display?: string;
  variant_size?: string;
  sku?: string;
  quantity: number;
  unit_price: string;
  line_total: string;
}

export interface AdminOrderNote {
  id: string | number;
  text: string;
  author_name?: string;
  created_at: string;
}

export interface AdminOrderEvent {
  status: string;
  status_display?: string;
  note?: string;
  created_at: string;
}

export interface AdminOrder {
  id: number;
  order_number: string;
  status: OrderStatus;
  status_display?: string;
  total: string;
  email: string;
  created_at: string;
  items: AdminOrderItem[];
  shipping_name?: string;
  shipping_first_name?: string;
  shipping_last_name?: string;
  shipping_address?: string;
  shipping_line1?: string;
  shipping_line2?: string;
  shipping_city?: string;
  shipping_postal_code?: string;
  shipping_province?: string;
  shipping_country?: string;
  phone?: string;
  payment_method?: string;
  payment_status?: string;
  paid_at?: string;
  tracking_number?: string;
  notes?: AdminOrderNote[];
  status_history?: AdminOrderEvent[];
}

export interface AdminOrderListParams {
  status?: string;
  date_from?: string;
  date_to?: string;
  search?: string;
  page: number;
  page_size: number;
  ordering: string;
}

export interface AdminDashboardData {
  today_orders: number;
  revenue_last_7_days: string | number;
  revenue_last_30_days: string | number;
  orders_by_status: Array<{ status: string; count: number }>;
  low_stock_variants: Array<{
    id: number;
    sku: string;
    product_name: string;
    metal: string;
    size: string;
    stock_quantity: number;
    reserved_quantity: number;
    available_stock: number;
  }>;
}

/* ---------------------------------------------------------------------------
   Backend shapes (admin_api/order_serializers.py) -> the AdminOrder shape the pages use.
   Kept in ONE place so the pages do not have to know the API layout.
   ------------------------------------------------------------------------- */
interface RawAdminAddress {
  first_name: string; last_name: string; line1: string; line2?: string;
  city: string; province: string; postal_code: string; country: string;
}
interface RawAdminOrderListItem {
  id: number;
  number: string;
  date: string;
  customer: { name: string; email: string };
  total: string;
  status: OrderStatus;
  item_count: number;
}
interface RawAdminOrderDetail {
  id: number;
  number: string;
  created_at: string;
  customer: { name: string; email: string };
  status: OrderStatus;
  total: string;
  tracking_number?: string;
  shipping_address: RawAdminAddress;
  payment: { status: string; updated_at: string } | null;
  items: Array<{
    id: number; product_name: string; variant_metal_display?: string; variant_size?: string;
    sku?: string; unit_price: string; quantity: number; line_total: string;
  }>;
  status_history: Array<{ id: number; timestamp: string; status: string; reason?: string | null }>;
  internal_notes: Array<{ id: number; body: string; author_name?: string | null; created_at: string }>;
}
interface RawAdminOrderNote { id: number; body: string; author_name?: string | null; created_at: string }

const statusLabel = (status: string): string =>
  orderStatusLabels[status as OrderStatus] ?? status;

function toNote(raw: RawAdminOrderNote): AdminOrderNote {
  return { id: raw.id, text: raw.body, author_name: raw.author_name ?? undefined, created_at: raw.created_at };
}

function toListOrder(raw: RawAdminOrderListItem): AdminOrder {
  return {
    id: raw.id,
    order_number: raw.number,
    status: raw.status,
    status_display: statusLabel(raw.status),
    total: raw.total,
    email: raw.customer.email,
    shipping_name: raw.customer.name,
    created_at: raw.date,
    items: [],
  };
}

function toDetailOrder(raw: RawAdminOrderDetail): AdminOrder {
  const a = raw.shipping_address;
  return {
    id: raw.id,
    order_number: raw.number,
    status: raw.status,
    status_display: statusLabel(raw.status),
    total: raw.total,
    email: raw.customer.email,
    created_at: raw.created_at,
    shipping_name: raw.customer.name,
    shipping_first_name: a.first_name,
    shipping_last_name: a.last_name,
    shipping_address: [a.line1, a.line2].filter(Boolean).join(', '),
    shipping_line1: a.line1,
    shipping_line2: a.line2,
    shipping_city: a.city,
    shipping_postal_code: a.postal_code,
    shipping_province: a.province,
    shipping_country: a.country,
    payment_method: raw.payment ? 'Carta (Stripe)' : undefined,
    payment_status: raw.payment?.status,
    paid_at: raw.payment?.status === 'succeeded' ? raw.payment.updated_at : undefined,
    tracking_number: raw.tracking_number || undefined,
    items: raw.items.map((item) => ({
      id: item.id,
      product_name: item.product_name,
      variant_info: [item.variant_metal_display, item.variant_size].filter(Boolean).join(', '),
      variant_metal_display: item.variant_metal_display,
      variant_size: item.variant_size,
      sku: item.sku,
      quantity: item.quantity,
      unit_price: item.unit_price,
      line_total: item.line_total,
    })),
    notes: raw.internal_notes.map(toNote),
    status_history: raw.status_history.map((event) => ({
      status: event.status,
      status_display: statusLabel(event.status),
      note: event.reason || undefined,
      created_at: event.timestamp,
    })),
  };
}

const orderPath = (orderNumber: string) => `proxy/orders/${encodeURIComponent(orderNumber)}/`;

export const adminOrdersApi = {
  dashboard: () => adminApi.request<AdminDashboardData>('proxy/dashboard/'),
  list: async (params: AdminOrderListParams): Promise<PaginatedResponse<AdminOrder> | AdminOrder[]> => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (!value) return;
      // The UI's date inputs are plain dates; the API filters on timestamps
      if (key === 'date_from') query.set('created_after', `${value}T00:00:00`);
      else if (key === 'date_to') query.set('created_before', `${value}T23:59:59`);
      else query.set(key, String(value));
    });
    const raw = await adminApi.request<PaginatedResponse<RawAdminOrderListItem> | RawAdminOrderListItem[]>(
      `proxy/orders/?${query.toString()}`,
    );
    return Array.isArray(raw) ? raw.map(toListOrder) : { ...raw, results: raw.results.map(toListOrder) };
  },
  // `orderNumber` is the order number shown in the UI (GB-2026…); the API also accepts the numeric id.
  detail: async (orderNumber: string): Promise<AdminOrder> =>
    toDetailOrder(await adminApi.request<RawAdminOrderDetail>(orderPath(orderNumber))),
  changeStatus: (orderNumber: string, status: OrderStatus, trackingNumber?: string) =>
    adminApi.request<void>(`${orderPath(orderNumber)}transition/`, {
      method: 'POST',
      body: JSON.stringify({
        status,
        // The API only accepts a tracking number together with the "shipped" status
        ...(status === 'shipped' && trackingNumber ? { tracking_number: trackingNumber } : {}),
      }),
    }),
  cancel: (orderNumber: string, reason: string) =>
    adminApi.request<void>(`${orderPath(orderNumber)}cancel/`, {
      method: 'POST',
      body: JSON.stringify({ reason }),
    }),
  addNote: async (orderNumber: string, text: string): Promise<AdminOrderNote> =>
    toNote(await adminApi.request<RawAdminOrderNote>(`${orderPath(orderNumber)}notes/`, {
      method: 'POST',
      body: JSON.stringify({ body: text }),
    })),
  // The API requires a reason (it is written to the audit trail)
  archive: (orderNumber: string, reason = 'Archiviato dal pannello di amministrazione') =>
    adminApi.request<void>(`${orderPath(orderNumber)}archive/`, {
      method: 'POST',
      body: JSON.stringify({ reason }),
    }),
};

export const orderStatusLabels: Record<OrderStatus, string> = {
  pending: 'In attesa',
  paid: 'Pagato',
  processing: 'In preparazione',
  shipped: 'Spedito',
  delivered: 'Consegnato',
  cancelled: 'Annullato',
  refunded: 'Rimborsato',
};

export function formatAdminMoney(value: string | number): string {
  const amount = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(amount)) return '—';
  return new Intl.NumberFormat('it-IT', {
    style: 'currency',
    currency: 'EUR',
  }).format(amount);
}

export function formatAdminDate(value: string, includeTime = false): string {
  return new Intl.DateTimeFormat('it-IT', {
    timeZone: 'Europe/Rome',
    dateStyle: 'medium',
    ...(includeTime ? { timeStyle: 'short' as const } : {}),
  }).format(new Date(value));
}
