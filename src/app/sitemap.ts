import type { MetadataRoute } from 'next';

/** Public pages worth indexing, plus every product on sale. */
const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://glorybelle.it';
const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
const PAGE_SIZE = 100;
const MAX_PAGES = 100;

const PAGES = [
  '', '/prodotti', '/about', '/contact', '/recensioni', '/shipping',
  '/atelier', '/atelier/anelli', '/atelier/collane', '/atelier/orecchini',
  '/condizioni-di-vendita', '/recesso', '/privacy',
];

async function productSlugs(): Promise<string[]> {
  const slugs: string[] = [];
  try {
    for (let page = 1; page <= MAX_PAGES; page += 1) {
      const res = await fetch(`${API_BASE}/api/products/?page_size=${PAGE_SIZE}&page=${page}`, {
        next: { revalidate: 3600 },
      });
      if (!res.ok) break;
      const data: { results?: { slug: string }[]; next?: string | null } = await res.json();
      slugs.push(...(data.results ?? []).map((product) => product.slug));
      if (!data.next) break;
    }
  } catch {
    // Backend unavailable — list what we have.
  }
  return slugs;
}

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const slugs = await productSlugs();
  // No lastModified: the API has no real change date, and a made-up one is ignored anyway.
  return [
    ...PAGES.map((path) => ({ url: `${BASE_URL}${path}` })),
    ...slugs.map((slug) => ({ url: `${BASE_URL}/prodotti/${slug}` })),
  ];
}
