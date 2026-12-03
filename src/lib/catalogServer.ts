/* =============================================================================
   Server-side catalog fetching for the shop page.

   Runs on the Next server only. The responses are PUBLIC and identical for every
   visitor, so they go through Next's shared data cache (revalidated every
   REVALIDATE_SECONDS). To keep that safe, these requests never carry cookies,
   Authorization headers or any other per-user data.
   ============================================================================= */
import type { Category, PaginatedResponse, ProductListItem } from './types';
import { SHOP_PAGE_SIZE, type ShopParams } from './shopQuery';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
const REVALIDATE_SECONDS = 120;

const METAL_LABELS: Record<string, string> = {
  gold: 'Oro 18K',
  rose: 'Oro Rosa',
  silver: 'Argento 925',
};

class CatalogFetchError extends Error {
  status: number;
  constructor(status: number) {
    super(`Catalog API error ${status}`);
    this.status = status;
  }
}

async function getJson<T>(path: string): Promise<T> {
  const res = await fetch(API_BASE + path, {
    headers: { Accept: 'application/json' },
    next: { revalidate: REVALIDATE_SECONDS },
  });
  if (!res.ok) throw new CatalogFetchError(res.status);
  return (await res.json()) as T;
}

/** Fill fields an older API response may lack, so cards never show a wrong price/metal. */
function normalizeProduct(item: ProductListItem): ProductListItem {
  return {
    ...item,
    min_price: item.min_price || item.price_range?.min || item.base_price,
    metal_display: item.metal_display || METAL_LABELS[item.metal] || '',
  };
}

export interface ShopData {
  products: ProductListItem[];
  categories: Category[];
  totalCount: number;
  pageCount: number;
  /** The requested page is past the last one (API answered 404). */
  outOfRange: boolean;
}

export async function fetchShopData(params: ShopParams): Promise<ShopData> {
  const productQuery = new URLSearchParams({
    ordering: params.sort,
    page_size: String(SHOP_PAGE_SIZE),
  });
  if (params.category) productQuery.set('category', params.category);
  if (params.metal) productQuery.set('metal', params.metal);
  if (params.page > 1) productQuery.set('page', String(params.page));

  const [categoriesResult, productsResult] = await Promise.allSettled([
    getJson<PaginatedResponse<Category> | Category[]>('/api/categories/?page_size=50'),
    getJson<PaginatedResponse<ProductListItem>>(`/api/products/?${productQuery.toString()}`),
  ]);

  const categories =
    categoriesResult.status === 'fulfilled'
      ? Array.isArray(categoriesResult.value)
        ? categoriesResult.value
        : categoriesResult.value.results ?? []
      : [];

  if (productsResult.status === 'rejected') {
    const reason = productsResult.reason;
    const outOfRange =
      params.page > 1 && reason instanceof CatalogFetchError && reason.status === 404;
    return { products: [], categories, totalCount: 0, pageCount: 1, outOfRange };
  }

  const { results, count } = productsResult.value;
  return {
    products: results.map(normalizeProduct),
    categories,
    totalCount: count,
    pageCount: Math.max(1, Math.ceil(count / SHOP_PAGE_SIZE)),
    outOfRange: false,
  };
}
