'use client';

import { Fragment } from 'react';
import ProductCard from './ProductCard';
import AtelierCard from './AtelierCard';
import EmptyState, { type EmptyStateProps } from './EmptyState';
import type { ProductListItem } from '@/lib/types';
import styles from './ProductGrid.module.css';

interface ProductGridProps {
  products: ProductListItem[];
  onQuickView?: (slug: string) => void;
  /** When true (default), insert an AtelierCard after the 4th product (design.md §4.6 row 4). */
  showAtelierCta?: boolean;
  /** Active category slug — picks a matching Atelier CTA variant. */
  activeCategory?: string;
  /** Active metal filter — the product opens with that metal selected. */
  activeMetal?: string;
  /** Why the grid is empty (only used when there are no products). */
  emptyState: EmptyStateProps;
}

// Atelier "create your own" CTA variants — picked based on active category.
const ATELIER_CTAS: Record<string, { title: string; subtitle: string; href: string; icon: 'ring' | 'necklace' | 'earrings' }> = {
  anelli:     { title: 'Crea il tuo anello',    subtitle: 'Personalizza ogni dettaglio', href: '/atelier/anelli',     icon: 'ring' },
  collane:    { title: 'Crea la tua collana',   subtitle: 'Il tuo pezzo unico',         href: '/atelier/collane',    icon: 'necklace' },
  orecchini:  { title: 'Crea i tuoi orecchini', subtitle: 'Scegli pietra e montatura',  href: '/atelier/orecchini',  icon: 'earrings' },
};
const DEFAULT_ATELIER = {
  title: 'Crea il tuo gioiello',
  subtitle: 'Personalizza ogni dettaglio',
  href: '/atelier',
  icon: 'ring' as const,
};

// The first grid row (4 cards on desktop) is above the fold: load those images eagerly.
const EAGER_IMAGE_COUNT = 4;

const ATELIER_INSERT_INDEX = 4;  // design.md §4.6 row 4 — interrupts the grid rhythm

export default function ProductGrid({
  products,
  onQuickView,
  showAtelierCta = true,
  activeCategory,
  activeMetal,
  emptyState,
}: ProductGridProps) {
  if (products.length === 0) {
    return <EmptyState key={emptyState.selectionName} {...emptyState} />;
  }

  // ── Pick Atelier CTA variant ──
  const atelier = (activeCategory && ATELIER_CTAS[activeCategory]) || DEFAULT_ATELIER;

  return (
    <div className={styles.grid}>
      {products.map((product, i) => (
        <Fragment key={product.id}>
          <ProductCard
            productId={product.id}
            name={product.name}
            slug={product.slug}
            preferredMetal={activeMetal}
            price={product.min_price || product.base_price}
            primaryImage={product.primary_image}
            hoverImage={product.hover_image}
            metal={product.metal}
            metalDisplay={product.metal_display}
            onQuickView={() => onQuickView?.(product.slug)}
            eager={i < EAGER_IMAGE_COUNT}
          />
          {showAtelierCta && i === ATELIER_INSERT_INDEX - 1 && (
            <AtelierCard
              title={atelier.title}
              subtitle={atelier.subtitle}
              href={atelier.href}
              icon={atelier.icon}
            />
          )}
        </Fragment>
      ))}
    </div>
  );
}