/* Server-side fetching of customer reviews (refreshed about once a minute). */
import type { Review, ReviewPage, ReviewSummary } from './types';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

async function getJson<T>(path: string): Promise<T | null> {
  try {
    const res = await fetch(`${API_BASE}/api/${path}`, {
      headers: { Accept: 'application/json', 'Accept-Language': 'it' },
      next: { revalidate: 60 },
    });
    return res.ok ? ((await res.json()) as T) : null;
  } catch {
    return null;
  }
}

/** `null` means "could not be loaded", which is not the same as "no reviews". */
export function fetchReviewHighlights() {
  return getJson<{ results: Review[]; summary: ReviewSummary }>('reviews/highlights/');
}

export function fetchReviewPage(page: number) {
  return getJson<ReviewPage>(`reviews/?page=${page}`);
}
