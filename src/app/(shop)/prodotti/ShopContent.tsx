'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import type { Category, ProductListItem } from '@/lib/types';
import { buildShopHref, type ShopParams } from '@/lib/shopQuery';
import ProductGrid from '@/components/product/ProductGrid';
import ProductFilters from '@/components/product/ProductFilters';
import Pagination from '@/components/product/Pagination';
import QuickViewModal from '@/components/product/QuickViewModal';
import styles from './page.module.css';

interface ShopContentProps {
  products: ProductListItem[];
  categories: Category[];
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

  const activeFilters = [
    params.category && {
      key: 'category' as const,
      label: categories.find((c) => c.slug === params.category)?.name || params.category,
    },
    params.metal && {
      key: 'metal' as const,
      label: params.metal === 'gold' ? 'Oro Giallo' : params.metal === 'rose' ? 'Oro Rosa' : 'Argento',
    },
  ].filter(Boolean) as { key: 'category' | 'metal'; label: string }[];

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
              onClick={() => change({ [f.key]: null })}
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
          activeCategory={params.category}
          activeMetal={params.metal}
          onCategoryChange={(v) => change({ category: v })}
          onMetalChange={(v) => change({ metal: v })}
          onSortChange={(v) => change({ sort: v })}
          sort={params.sort}
        />
        <div
          className={`${styles.gridWrap} ${isPending ? styles.gridPending : ''}`}
          aria-busy={isPending}
        >
          <ProductGrid
            products={products}
            activeCategory={params.category || undefined}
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
        onClose={() => setQuickViewSlug(null)}
      />
    </div>
  );
}
