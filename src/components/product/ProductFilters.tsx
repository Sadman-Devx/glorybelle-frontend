'use client';

import { useState, useEffect } from 'react';
import type { Category, ProductFacet } from '@/lib/types';
import { COMING_SOON, isComingSoon } from '@/lib/availability';
import { DEFAULT_SORT, PRICE_PRESETS, parsePrice, type ShopParams } from '@/lib/shopQuery';
import { lockBodyScroll } from '@/lib/scrollLock';
import styles from './ProductFilters.module.css';

interface ProductFiltersProps {
  categories: Category[];
  facets: ProductFacet[] | null;
  params: ShopParams;
  onChange: (patch: Partial<ShopParams>) => void;
  onReset: () => void;
  /** When true, shows skeleton placeholders instead of the category list (during initial fetch). */
  loading?: boolean;
}

export const METALS = [
  { value: 'gold', label: 'Oro Giallo' },
  { value: 'rose', label: 'Oro Rosa' },
  { value: 'silver', label: 'Argento' },
];

export const GEMS = [
  { value: 'diamond', label: 'Diamante' },
  { value: 'emerald', label: 'Smeraldo' },
  { value: 'ruby', label: 'Rubino' },
  { value: 'sapphire', label: 'Zaffiro' },
  { value: 'amethyst', label: 'Ametista' },
];

const SORTS = [
  { value: '-created_at', label: 'Più recenti' },
  { value: '-is_featured', label: 'In evidenza' },
  { value: 'base_price', label: 'Prezzo: dal più basso' },
  { value: '-base_price', label: 'Prezzo: dal più alto' },
  { value: 'name', label: 'Nome A-Z' },
  { value: '-name', label: 'Nome Z-A' },
];

/** Min / max inputs. Re-mounted (via `key`) whenever the applied range changes. */
function PriceForm({
  minPrice,
  maxPrice,
  onApply,
}: {
  minPrice: number | null;
  maxPrice: number | null;
  onApply: (min: number | null, max: number | null) => void;
}) {
  const [min, setMin] = useState(minPrice?.toString() ?? '');
  const [max, setMax] = useState(maxPrice?.toString() ?? '');

  return (
    <form
      className={styles.priceForm}
      onSubmit={(e) => {
        e.preventDefault();
        let low = parsePrice(min);
        let high = parsePrice(max);
        if (low !== null && high !== null && low > high) [low, high] = [high, low];
        onApply(low, high);
      }}
    >
      {[
        { label: 'Min €', name: 'Prezzo minimo in euro', value: min, set: setMin },
        { label: 'Max €', name: 'Prezzo massimo in euro', value: max, set: setMax },
      ].map((field) => (
        <input
          key={field.label}
          type="text"
          inputMode="numeric"
          maxLength={7}
          className={styles.priceInput}
          placeholder={field.label}
          aria-label={field.name}
          value={field.value}
          onChange={(e) => field.set(e.target.value.replace(/\D/g, ''))}
        />
      ))}
      <button type="submit" className={styles.priceApply}>Applica</button>
    </form>
  );
}

export default function ProductFilters({
  categories,
  facets,
  params,
  onChange,
  onReset,
  loading = false,
}: ProductFiltersProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { category, metal, gem, minPrice, maxPrice, sort } = params;
  const hasPrice = minPrice !== null || maxPrice !== null;

  // Lock page scroll + ESC to close while the mobile bottom-sheet is open
  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    document.addEventListener('keydown', onKey);
    const unlock = lockBodyScroll();
    return () => {
      document.removeEventListener('keydown', onKey);
      unlock();
    };
  }, [mobileOpen]);

  // Active filter count — shown as a pill badge on the mobile trigger ("Filtra (2)")
  // per design.md §1.3.1 step 1.
  const activeCount = [category, metal, gem, hasPrice, sort !== DEFAULT_SORT].filter(Boolean).length;

  const option = (key: string, label: string, active: boolean, soon: boolean, onClick: () => void) => (
    <button
      key={key}
      className={`${styles.filterBtn} ${active ? styles.active : ''} ${soon ? styles.soon : ''}`}
      onClick={onClick}
      aria-pressed={active}
    >
      {label}
      {soon && <span className={styles.comingSoon}>{COMING_SOON}</span>}
    </button>
  );

  // Nothing on sale for this category / metal / gem → a price range is meaningless.
  const priceUnavailable = !hasPrice && isComingSoon(facets, params);

  const filterContent = (
    <>
      {/* Categories */}
      <div className={styles.filterGroup}>
        <h4 className={styles.filterTitle}>Categoria</h4>
        {loading ? (
          // Skeleton — design.md §1.7: soft ivory pulsing blocks, not gray spinners
          <>
            <div className={styles.skeletonLine} />
            <div className={styles.skeletonLine} />
            <div className={styles.skeletonLine} />
            <div className={styles.skeletonLine} />
          </>
        ) : (
          <>
            {option('all', 'Tutte', !category, false, () => onChange({ category: null }))}
            {categories.map((cat) =>
              option(cat.slug, cat.name, category === cat.slug, isComingSoon(facets, { category: cat.slug }),
                () => onChange({ category: cat.slug })),
            )}
          </>
        )}
      </div>

      {/* Metal */}
      <div className={styles.filterGroup}>
        <h4 className={styles.filterTitle}>Metallo</h4>
        {option('all', 'Tutti', !metal, false, () => onChange({ metal: null }))}
        {METALS.map((m) =>
          option(m.value, m.label, metal === m.value, isComingSoon(facets, { category, metal: m.value }),
            () => onChange({ metal: m.value })),
        )}
      </div>

      {/* Price range */}
      <div className={styles.filterGroup}>
        <h4 className={styles.filterTitle}>
          Fascia di prezzo
          {priceUnavailable && <span className={styles.comingSoon}>{COMING_SOON}</span>}
        </h4>
        {!priceUnavailable && (
          <>
            {option('all', 'Tutti i prezzi', !hasPrice, false, () => onChange({ minPrice: null, maxPrice: null }))}
            {PRICE_PRESETS.map((p) =>
              option(p.label, p.label, minPrice === p.min && maxPrice === p.max, false,
                () => onChange({ minPrice: p.min, maxPrice: p.max })),
            )}
            <PriceForm
              key={`${minPrice}-${maxPrice}`}
              minPrice={minPrice}
              maxPrice={maxPrice}
              onApply={(min, max) => onChange({ minPrice: min, maxPrice: max })}
            />
          </>
        )}
      </div>

      {/* Gemstone */}
      <div className={styles.filterGroup}>
        <h4 className={styles.filterTitle}>Pietra preziosa</h4>
        {option('all', 'Tutte', !gem, false, () => onChange({ gem: null }))}
        {GEMS.map((g) =>
          option(g.value, g.label, gem === g.value, isComingSoon(facets, { category, metal, gem: g.value }),
            () => onChange({ gem: g.value })),
        )}
      </div>

      {/* Sort */}
      <div className={styles.filterGroup}>
        <h4 className={styles.filterTitle}>Ordina per</h4>
        {SORTS.map((s) =>
          option(s.value, s.label, sort === s.value, false, () => onChange({ sort: s.value })),
        )}
      </div>
    </>
  );

  return (
    <>
      {/* Desktop sidebar — design.md §1.3: always expanded beside the grid ≥1024px */}
      <aside className={styles.sidebar} aria-label="Filtri">
        {filterContent}
      </aside>

      {/* Mobile / tablet bottom-sheet trigger — design.md §1.3.1 step 1
          Pill-shaped "Filtra (N)" button, count badge when filters active */}
      <button
        className={styles.mobileToggle}
        onClick={() => setMobileOpen(true)}
        aria-label={`Apri filtri${activeCount > 0 ? ` (${activeCount} attivi)` : ''}`}
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
          <line x1="4" y1="6" x2="20" y2="6" />
          <line x1="4" y1="12" x2="14" y2="12" />
          <line x1="4" y1="18" x2="18" y2="18" />
        </svg>
        Filtra{activeCount > 0 ? ` (${activeCount})` : ''}
      </button>

      {/* Mobile bottom-sheet — design.md §1.3.1 step 2
          Slides up from bottom, ~80-85% viewport height, leaves grid peeking above */}
      {mobileOpen && (
        <div
          className={styles.sheetOverlay}
          onClick={() => setMobileOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Pannello filtri"
        >
          <div
            className={styles.sheet}
            onClick={(e) => e.stopPropagation()}
          >
            {/* design.md §1.3.1 step 4: "Clear all" link top-left + close X top-right */}
            <div className={styles.sheetHeader}>
              <h3 className={styles.sheetTitle}>Filtri</h3>
              <button
                className={styles.sheetClose}
                onClick={() => setMobileOpen(false)}
                aria-label="Chiudi filtri"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>

            {/* design.md §1.3.1 step 3: accordion (one section open at a time).
                For MVP, all sections render expanded — the sheet scrolls if needed. */}
            <div className={styles.sheetBody}>
              {filterContent}
            </div>

            {/* design.md §1.3.1 step 4: sticky footer with primary "Applica" button */}
            <div className={styles.sheetFooter}>
              <button
                className={styles.clearAll}
                onClick={onReset}
                disabled={activeCount === 0}
              >
                Cancella tutto
              </button>
              <button
                className={styles.applyBtn}
                onClick={() => setMobileOpen(false)}
              >
                Mostra risultati
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}