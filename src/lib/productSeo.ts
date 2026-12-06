/* Search-engine data derived from a product. Pure functions. */
import { SITE_NAME } from './siteConfig';
import type { Product, ReviewSummary } from './types';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://glorybelle.it';

const absolute = (url: string) => new URL(url, SITE_URL).toString();

export function productImages(product: Product): string[] {
  return [...product.images]
    .sort((a, b) => Number(b.is_primary) - Number(a.is_primary))
    .map((image) => image.image)
    .filter(Boolean)
    .map(absolute);
}

export function productDescription(product: Product): string {
  const text = product.description.replace(/\s+/g, ' ').trim()
    || [product.name, product.metal_display, product.category?.name].filter(Boolean).join(' · ');
  if (text.length <= 160) return text;
  return `${text.slice(0, 157).replace(/\s+\S*$/, '')}…`;
}

/** schema.org/Product as a string that is safe inside a <script> element. */
export function productJsonLd(product: Product, reviews: ReviewSummary | null): string {
  const active = product.variants.filter((v) => v.is_active);
  const prices = active.map((v) => Number(v.price_override || v.price || product.base_price));
  const url = absolute(`/prodotti/${product.slug}`);
  const availability = active.some((v) => v.available_stock > 0)
    ? 'https://schema.org/InStock'
    : 'https://schema.org/OutOfStock';
  const images = productImages(product);

  const data = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: productDescription(product),
    url,
    brand: { '@type': 'Brand', name: SITE_NAME },
    ...(product.category?.name && { category: product.category.name }),
    ...(images.length > 0 && { image: images }),
    ...(prices.length > 0 && {
      offers: Math.min(...prices) === Math.max(...prices)
        ? { '@type': 'Offer', price: prices[0].toFixed(2), priceCurrency: 'EUR', availability, url }
        : {
            '@type': 'AggregateOffer',
            lowPrice: Math.min(...prices).toFixed(2),
            highPrice: Math.max(...prices).toFixed(2),
            offerCount: prices.length,
            priceCurrency: 'EUR',
            availability,
          },
    }),
    // Only real, visible reviews; no rating at all until there is one.
    ...(reviews && reviews.count > 0 && reviews.average !== null && {
      aggregateRating: {
        '@type': 'AggregateRating',
        ratingValue: reviews.average,
        reviewCount: reviews.count,
      },
    }),
  };
  return JSON.stringify(data).replace(/</g, '\\u003c');
}
