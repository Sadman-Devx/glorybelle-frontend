/* =============================================================================
   Shop (/prodotti) query handling — shared by the server page and the client UI.

   Everything that arrives in the URL is untrusted. It is validated against an
   allow-list here, BEFORE it is used to build an API request or a cache key, so
   random query strings can neither reach the backend nor flood the data cache.
   ============================================================================= */

/** 23 products + the Atelier CTA card = 24 cells = 6 full rows of 4. */
export const SHOP_PAGE_SIZE = 23;

export const DEFAULT_SORT = '-created_at';
/** Keep in sync with SORTS in components/product/ProductFilters.tsx. */
export const SORT_VALUES = ['-created_at', 'base_price', '-base_price', 'name'] as const;
export const METAL_VALUES = ['gold', 'rose', 'silver'] as const;

const MAX_PAGE = 1000;
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export interface ShopParams {
  category: string | null;
  metal: string | null;
  sort: string;
  page: number;
}

type RawParams = Record<string, string | string[] | undefined>;

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export function parseShopParams(raw: RawParams): ShopParams {
  const category = first(raw.category);
  const metal = first(raw.metal);
  const sort = first(raw.sort);
  const page = Number(first(raw.page));

  return {
    category: category && category.length <= 120 && SLUG_PATTERN.test(category) ? category : null,
    metal: metal && (METAL_VALUES as readonly string[]).includes(metal) ? metal : null,
    sort: sort && (SORT_VALUES as readonly string[]).includes(sort) ? sort : DEFAULT_SORT,
    page: Number.isInteger(page) && page >= 1 && page <= MAX_PAGE ? page : 1,
  };
}

/** Canonical URL for a set of shop params (defaults are omitted). */
export function buildShopHref(params: ShopParams): string {
  const query = new URLSearchParams();
  if (params.category) query.set('category', params.category);
  if (params.metal) query.set('metal', params.metal);
  if (params.sort !== DEFAULT_SORT) query.set('sort', params.sort);
  if (params.page > 1) query.set('page', String(params.page));
  const qs = query.toString();
  return qs ? `/prodotti?${qs}` : '/prodotti';
}
