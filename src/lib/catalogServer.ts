/* =============================================================================
   Server-side catalog fetching for the shop page.

   Runs on the Next server only. The responses are PUBLIC and identical for every
   visitor, so they go through Next's shared data cache (revalidated every
   REVALIDATE_SECONDS). To keep that safe, these requests never carry cookies,
   Authorization headers or any other per-user data.
   ============================================================================= */
import type { Category, PaginatedResponse, ProductFacet, ProductListItem } from './types';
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

async function getJson<T>(path: string, cacheable = true): Promise<T> {
  const res = await fetch(API_BASE + path, {
    headers: { Accept: 'application/json', 'Accept-Language': 'it' },
    ...(cacheable ? { next: { revalidate: REVALIDATE_SECONDS } } : { cache: 'no-store' as const }),
  });
  if (!res.ok) throw new CatalogFetchError(res.status);
  return (await res.json()) as T;
}

/** What is currently on sale; `null` when it cannot be determined. */
export async function fetchFacets(): Promise<ProductFacet[] | null> {
  try {
    const data = await getJson<ProductFacet[]>('/api/products/facets/');
    return Array.isArray(data) ? data : null;
  } catch {
    return null;
  }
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
  facets: ProductFacet[] | null;
  totalCount: number;
  pageCount: number;
  /** The product list could not be loaded (not the same as "nothing to show"). */
  failed: boolean;
  /** The requested page is past the last one (API answered 404). */
  outOfRange: boolean;
}

async function settle<T>(promise: Promise<T>): Promise<PromiseSettledResult<T>> {
  return (await Promise.allSettled([promise]))[0];
}

export async function fetchShopData(params: ShopParams): Promise<ShopData> {
  const productQuery = new URLSearchParams({
    ordering: params.sort,
    page_size: String(SHOP_PAGE_SIZE),
  });
  if (params.search) productQuery.set('search', params.search);
  if (params.category) productQuery.set('category', params.category);
  if (params.metal) productQuery.set('metal', params.metal);
  if (params.gem) productQuery.set('gem', params.gem);
  if (params.minPrice !== null) productQuery.set('min_price', String(params.minPrice));
  if (params.maxPrice !== null) productQuery.set('max_price', String(params.maxPrice));
  if (params.page > 1) productQuery.set('page', String(params.page));

  // Free-form prices and search text would create unlimited cache entries.
  const cacheable =
    params.search === null && params.minPrice === null && params.maxPrice === null;

  const [categoriesResult, productsResult, facets] = await Promise.all([
    settle(getJson<PaginatedResponse<Category> | Category[]>('/api/categories/?page_size=50')),
    settle(
      getJson<PaginatedResponse<ProductListItem>>(`/api/products/?${productQuery.toString()}`, cacheable),
    ),
    fetchFacets(),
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
    return { products: [], categories, facets, totalCount: 0, pageCount: 1, outOfRange, failed: true };
  }

  const { results, count } = productsResult.value;
  return {
    products: results.map(normalizeProduct),
    categories,
    facets,
    totalCount: count,
    pageCount: Math.max(1, Math.ceil(count / SHOP_PAGE_SIZE)),
    outOfRange: false,
    failed: false,
  };
}
