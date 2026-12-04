/* =============================================================================
   Availability — decides what is shown as "Prossimamente" (coming soon).

   The API (/api/products/facets/) lists every category / metal / gem
   combination that has at least one active product. Nothing is switched on or
   off by hand: publishing the first product removes the label by itself.

   `null` means "availability unknown" (request failed). In that case nothing is
   labelled coming soon, so an API problem never hides a real collection.
   ============================================================================= */
import type { ProductFacet } from './types';

export const COMING_SOON = 'Prossimamente';

export interface Selection {
  category?: string | null;
  metal?: string | null;
  gem?: string | null;
}

export function isComingSoon(facets: ProductFacet[] | null, selection: Selection): boolean {
  if (!facets) return false;
  return !facets.some(
    (f) =>
      f.count > 0 &&
      (!selection.category || f.category === selection.category) &&
      (!selection.metal || f.metal === selection.metal) &&
      (!selection.gem || f.gem === selection.gem),
  );
}
