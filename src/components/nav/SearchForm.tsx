'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { buildShopHref, DEFAULT_SORT, parseSearch, SEARCH_MIN_LENGTH } from '@/lib/shopQuery';
import styles from './SearchForm.module.css';

/** Searches the whole collection; used by the header and the mobile menu. */
export default function SearchForm({ onDone, autoFocus }: { onDone: () => void; autoFocus?: boolean }) {
  const router = useRouter();
  const [query, setQuery] = useState('');

  function submit(event: FormEvent) {
    event.preventDefault();
    const search = parseSearch(query);
    if (!search) return;
    router.push(buildShopHref({
      search, category: null, metal: null, gem: null,
      minPrice: null, maxPrice: null, sort: DEFAULT_SORT, page: 1,
    }));
    onDone();
  }

  return (
    <form className={styles.form} onSubmit={submit} role="search">
      <input
        type="search"
        className={styles.input}
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Cerca gioielli…"
        aria-label="Cerca nel catalogo"
        minLength={SEARCH_MIN_LENGTH}
        maxLength={80}
        required
        autoFocus={autoFocus}
      />
      <button type="submit" className={styles.button}>Cerca</button>
    </form>
  );
}
