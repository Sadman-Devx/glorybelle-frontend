'use client';

import Link from 'next/link';
import type { MouseEvent } from 'react';
import styles from './Pagination.module.css';

interface PaginationProps {
  page: number;
  pageCount: number;
  /** URL of a given page (real hrefs: crawlers, middle-click and "open in new tab" keep working). */
  hrefFor: (page: number) => string;
  /** Called on a plain left click so the parent can run the navigation as a transition. */
  onNavigate: (href: string) => void;
}

type Item = number | 'gap-start' | 'gap-end';

/** 1 … 4 5 [6] 7 8 … 20 — always first, last and the neighbours of the current page. */
function pageItems(page: number, pageCount: number): Item[] {
  if (pageCount <= 7) return Array.from({ length: pageCount }, (_, i) => i + 1);

  const wanted = new Set([1, pageCount, page - 1, page, page + 1]);
  const pages = [...wanted].filter((n) => n >= 1 && n <= pageCount).sort((a, b) => a - b);

  const items: Item[] = [];
  pages.forEach((n, i) => {
    if (i > 0 && n - pages[i - 1] > 1) items.push(i === 1 ? 'gap-start' : 'gap-end');
    items.push(n);
  });
  return items;
}

export default function Pagination({ page, pageCount, hrefFor, onNavigate }: PaginationProps) {
  if (pageCount <= 1) return null;

  const handleClick = (event: MouseEvent<HTMLAnchorElement>, href: string) => {
    if (event.defaultPrevented || event.button !== 0) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    onNavigate(href);
  };

  const prevHref = page > 1 ? hrefFor(page - 1) : null;
  const nextHref = page < pageCount ? hrefFor(page + 1) : null;

  return (
    <nav className={styles.nav} aria-label="Paginazione">
      <ul className={styles.list}>
        <li>
          {prevHref ? (
            <Link
              href={prevHref}
              rel="prev"
              className={styles.control}
              aria-label="Pagina precedente"
              onClick={(e) => handleClick(e, prevHref)}
            >
              <span aria-hidden="true">‹</span>
            </Link>
          ) : (
            <span className={`${styles.control} ${styles.disabled}`} aria-hidden="true">‹</span>
          )}
        </li>

        {pageItems(page, pageCount).map((item) => {
          if (typeof item !== 'number') {
            return (
              <li key={item} className={styles.gap} aria-hidden="true">…</li>
            );
          }
          if (item === page) {
            return (
              <li key={item}>
                <span className={`${styles.control} ${styles.current}`} aria-current="page">
                  {item}
                </span>
              </li>
            );
          }
          const href = hrefFor(item);
          return (
            <li key={item}>
              <Link
                href={href}
                className={styles.control}
                aria-label={`Pagina ${item}`}
                onClick={(e) => handleClick(e, href)}
              >
                {item}
              </Link>
            </li>
          );
        })}

        <li>
          {nextHref ? (
            <Link
              href={nextHref}
              rel="next"
              className={styles.control}
              aria-label="Pagina successiva"
              onClick={(e) => handleClick(e, nextHref)}
            >
              <span aria-hidden="true">›</span>
            </Link>
          ) : (
            <span className={`${styles.control} ${styles.disabled}`} aria-hidden="true">›</span>
          )}
        </li>
      </ul>
    </nav>
  );
}
