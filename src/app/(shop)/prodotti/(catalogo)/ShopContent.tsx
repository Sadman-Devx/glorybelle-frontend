'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import type { Category, ProductFacet, ProductListItem } from '@/lib/types';
import { isComingSoon } from '@/lib/availability';
import { buildShopHref, DEFAULT_SORT, type ShopParams } from '@/lib/shopQuery';
import ProductGrid from '@/components/product/ProductGrid';
import ProductFilters, { GEMS, METALS } from '@/components/product/ProductFilters';
import Pagination from '@/components/product/Pagination';
import QuickViewModal from '@/components/product/QuickViewModal';
import styles from './page.module.css';

interface ShopContentProps {
  products: ProductListItem[];
  categories: Category[];
  facets: ProductFacet[] | null;
  failed: boolean;
  totalCount: number;
  pageCount: number;
  params: ShopParams;
}

/**
 * Interactive part of the shop page. The data arrives already fetched from the
 * server (page.tsx), so the first paint has the grid; filtering / paging just
 * navigates to a new URL, and the previous grid stays visible (dimmed) until the
 * next one is ready.
 */
export default function ShopContent({
  products,
  categories,
  facets,
  failed,
  totalCount,
  pageCount,
  params,
}: ShopContentProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [quickViewSlug, setQuickViewSlug] = useState<string | null>(null);

  const go = (href: string) => {
    startTransition(() => {
      router.push(href);
    });
  };

  // Changing any filter or the sort order always returns to the first page.
  const change = (patch: Partial<ShopParams>) => go(buildShopHref({ ...params, ...patch, page: 1 }));

  const categoryName = params.category
    ? categories.find((c) => c.slug === params.category)?.name || params.category
    : null;
  const metalName = METALS.find((m) => m.value === params.metal)?.label ?? null;
  const gemName = GEMS.find((g) => g.value === params.gem)?.label ?? null;
  const hasPrice = params.minPrice !== null || params.maxPrice !== null;
  const priceName = !hasPrice
    ? null
    : params.minPrice === null
      ? `Fino a €${params.maxPrice}`
      : params.maxPrice === null
        ? `Da €${params.minPrice}`
        : `€${params.minPrice} – €${params.maxPrice}`;

  const activeFilters = [
    params.search && { key: 'search', label: `Ricerca: “${params.search}”`, patch: { search: null } },
    categoryName && { key: 'category', label: categoryName, patch: { category: null } },
    metalName && { key: 'metal', label: metalName, patch: { metal: null } },
    gemName && { key: 'gem', label: gemName, patch: { gem: null } },
    priceName && { key: 'price', label: priceName, patch: { minPrice: null, maxPrice: null } },
  ].filter(Boolean) as { key: string; label: string; patch: Partial<ShopParams> }[];

  // No hits for a search is not the same as a collection that is still to come.
  const comingSoon = !failed && !params.search && isComingSoon(facets, params);

  const countLabel = isPending
    ? 'Caricamento…'
    : `${totalCount} ${totalCount === 1 ? 'prodotto' : 'prodotti'}`;

  return (
    <div className="container">
      <div className={styles.shopHeader}>
        <h1 className="heading-section">Collezione</h1>
        <p className={styles.count} aria-live="polite">{countLabel}</p>
      </div>

      {activeFilters.length > 0 && (
        <div className={styles.chips}>
          {activeFilters.map((f) => (
            <button
              key={f.key}
              className={styles.chip}
              onClick={() => change(f.patch)}
              aria-label={`Rimuovi filtro: ${f.label}`}
            >
              {f.label}
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          ))}
        </div>
      )}

      <div className={styles.layout}>
        <ProductFilters
          categories={categories}
          facets={facets}
          params={params}
          onChange={change}
          onReset={() =>
            change({ search: null, category: null, metal: null, gem: null, minPrice: null, maxPrice: null, sort: DEFAULT_SORT })
          }
        />
        <div
          className={`${styles.gridWrap} ${isPending ? styles.gridPending : ''}`}
          aria-busy={isPending}
        >
          <ProductGrid
            products={products}
            activeCategory={params.category || undefined}
            activeMetal={params.metal || undefined}
            emptyState={{
              failed,
              comingSoon,
              selectionName: [categoryName, metalName, gemName].filter(Boolean).join(' · '),
              searchTerm: params.search,
              hasPrice,
              onClearPrice: () => change({ minPrice: null, maxPrice: null }),
              onRetry: () => startTransition(() => router.refresh()),
            }}
            onQuickView={(slug) => setQuickViewSlug(slug)}
          />
          <Pagination
            page={params.page}
            pageCount={pageCount}
            hrefFor={(page) => buildShopHref({ ...params, page })}
            onNavigate={go}
          />
        </div>
      </div>

      {/* Quick View modal — P0 fix #8 wire-up */}
      <QuickViewModal
        slug={quickViewSlug}
        preferredMetal={params.metal}
        onClose={() => setQuickViewSlug(null)}
      />
    </div>
  );
}
