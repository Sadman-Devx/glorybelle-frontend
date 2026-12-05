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
export const SORT_VALUES = [
  '-created_at',
  'base_price',
  '-base_price',
  'name',
  '-name',
  '-is_featured',
] as const;
export const METAL_VALUES = ['gold', 'rose', 'silver'] as const;
export const GEM_VALUES = ['diamond', 'emerald', 'ruby', 'sapphire', 'amethyst'] as const;

/** Quick price ranges (EUR) — used by the shop sidebar and the header mega menu. */
export const PRICE_PRESETS: { label: string; min: number | null; max: number | null }[] = [
  { label: 'Fino a €250', min: null, max: 250 },
  { label: '€250 – €1.000', min: 250, max: 1000 },
  { label: '€1.000 – €2.000', min: 1000, max: 2000 },
  { label: 'Oltre €2.000', min: 2000, max: null },
];

const MAX_PAGE = 1000;
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export interface ShopParams {
  /** Free-text search from the header search box. */
  search: string | null;
  category: string | null;
  metal: string | null;
  gem: string | null;
  /** Price bounds in whole euros, inclusive. */
  minPrice: number | null;
  maxPrice: number | null;
  sort: string;
  page: number;
}

type RawParams = Record<string, string | string[] | undefined>;

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

/** Whole, non-negative euros; anything else is ignored. */
export function parsePrice(value: string | undefined): number | null {
  return value && /^\d{1,7}$/.test(value.trim()) ? Number(value.trim()) : null;
}

export const SEARCH_MIN_LENGTH = 2;
const SEARCH_MAX_LENGTH = 80;

/** Trimmed, single-spaced, bounded search text; `null` when too short. */
export function parseSearch(value: string | undefined): string | null {
  const text = (value ?? '')
    .replace(/[\u0000-\u001f\u007f]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, SEARCH_MAX_LENGTH)
    .trim();
  return text.length >= SEARCH_MIN_LENGTH ? text : null;
}

export function parseShopParams(raw: RawParams): ShopParams {
  const category = first(raw.category);
  const metal = first(raw.metal);
  const sort = first(raw.sort);
  const page = Number(first(raw.page));
  const gem = first(raw.gem);
  let minPrice = parsePrice(first(raw.min_price));
  let maxPrice = parsePrice(first(raw.max_price));
  if (minPrice !== null && maxPrice !== null && minPrice > maxPrice) {
    [minPrice, maxPrice] = [maxPrice, minPrice];
  }

  return {
    search: parseSearch(first(raw.search)),
    category: category && category.length <= 120 && SLUG_PATTERN.test(category) ? category : null,
    metal: metal && (METAL_VALUES as readonly string[]).includes(metal) ? metal : null,
    gem: gem && (GEM_VALUES as readonly string[]).includes(gem) ? gem : null,
    minPrice,
    maxPrice,
    sort: sort && (SORT_VALUES as readonly string[]).includes(sort) ? sort : DEFAULT_SORT,
    page: Number.isInteger(page) && page >= 1 && page <= MAX_PAGE ? page : 1,
  };
}

/** Canonical URL for a set of shop params (defaults are omitted). */
export function buildShopHref(params: ShopParams): string {
  const query = new URLSearchParams();
  if (params.search) query.set('search', params.search);
  if (params.category) query.set('category', params.category);
  if (params.metal) query.set('metal', params.metal);
  if (params.gem) query.set('gem', params.gem);
  if (params.minPrice !== null) query.set('min_price', String(params.minPrice));
  if (params.maxPrice !== null) query.set('max_price', String(params.maxPrice));
  if (params.sort !== DEFAULT_SORT) query.set('sort', params.sort);
  if (params.page > 1) query.set('page', String(params.page));
  const qs = query.toString();
  return qs ? `/prodotti?${qs}` : '/prodotti';
}
