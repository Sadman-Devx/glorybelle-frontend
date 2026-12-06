/* Server-side data of one product, for the page HTML, its metadata and structured data. */
import { cache } from 'react';
import type { Product, ReviewSummary } from './types';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

async function get(path: string) {
  return fetch(API_BASE + path, { headers: { Accept: 'application/json', 'Accept-Language': 'it' }, next: { revalidate: 60 } });
}

export type ProductResult =
  | { status: 'ok'; product: Product }
  | { status: 'missing' }
  /** The API could not be reached: not the same as "no such product". */
  | { status: 'error' };

export const fetchProduct = cache(async (slug: string): Promise<ProductResult> => {
  if (!/^[-\w]+$/.test(slug)) return { status: 'missing' };
  try {
    const res = await get(`/api/products/${slug}/`);
    if (res.status === 404) return { status: 'missing' };
    if (!res.ok) return { status: 'error' };
    return { status: 'ok', product: (await res.json()) as Product };
  } catch {
    return { status: 'error' };
  }
});

export async function fetchReviewSummary(slug: string): Promise<ReviewSummary | null> {
  try {
    const res = await get(`/api/products/${slug}/reviews/`);
    return res.ok ? ((await res.json()).summary ?? null) : null;
  } catch {
    return null;
  }
}
