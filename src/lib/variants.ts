import type { ProductVariant } from './types';

export function productHref(slug: string, metal?: string | null): string {
  return metal ? `/prodotti/${slug}?metal=${encodeURIComponent(metal)}` : `/prodotti/${slug}`;
}

/** The variant to preselect: the wanted metal first, and one in stock first. */
export function initialVariant(
  variants: ProductVariant[],
  metal?: string | null,
): ProductVariant | undefined {
  const active = variants.filter((v) => v.is_active);
  const wanted = active.filter((v) => v.metal === metal);
  const pool = wanted.length > 0 ? wanted : active;
  return pool.find((v) => v.available_stock > 0) ?? pool[0] ?? variants[0];
}
