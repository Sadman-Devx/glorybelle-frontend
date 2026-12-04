'use client';

import { useEffect, useState } from 'react';
import { catalog } from '@/lib/api';
import type { ProductFacet } from '@/lib/types';

const TTL_MS = 60_000;
let cache: { at: number; request: Promise<ProductFacet[] | null> } | null = null;

function loadFacets(): Promise<ProductFacet[] | null> {
  if (!cache || Date.now() - cache.at > TTL_MS) {
    const request = catalog
      .facets()
      .then((data) => (Array.isArray(data) ? data : null))
      .catch(() => {
        cache = null; // try again next time
        return null;
      });
    cache = { at: Date.now(), request };
  }
  return cache.request;
}

/** Availability for client components (menus). Fetched only when `enabled`. */
export function useAvailability(enabled = true): ProductFacet[] | null {
  const [facets, setFacets] = useState<ProductFacet[] | null>(null);

  useEffect(() => {
    if (!enabled) return;
    let alive = true;
    void loadFacets().then((data) => {
      if (alive) setFacets(data);
    });
    return () => {
      alive = false;
    };
  }, [enabled]);

  return facets;
}
