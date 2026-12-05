'use client';

import { useState } from 'react';
import Link from 'next/link';
import { newsletter } from '@/lib/api';
import { COMING_SOON } from '@/lib/availability';
import styles from './ProductGrid.module.css';

export interface EmptyStateProps {
  /** The catalog could not be loaded. */
  failed: boolean;
  /** Nothing is on sale yet for this category / metal / gem. */
  comingSoon: boolean;
  /** e.g. "Anelli · Oro Rosa"; empty when nothing is selected. */
  selectionName: string;
  /** Set when the shopper searched for something. */
  searchTerm: string | null;
  hasPrice: boolean;
  onClearPrice: () => void;
  onRetry: () => void;
}

/** Empty shop grid (design.md §1.6 — branded, never a generic 404). */
export default function EmptyState({
  failed,
  comingSoon,
  selectionName,
  searchTerm,
  hasPrice,
  onClearPrice,
  onRetry,
}: EmptyStateProps) {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');

  const heading = failed
    ? 'Non riusciamo a caricare la collezione'
    : comingSoon
      ? selectionName
        ? `${selectionName}: in arrivo`
        : 'La collezione è in arrivo'
      : searchTerm
        ? `Nessun risultato per “${searchTerm}”`
        : 'Nessun gioiello corrisponde a questi filtri';

  const subline = failed
    ? 'Riprova tra qualche istante.'
    : comingSoon
      ? 'Stiamo lavorando a qualcosa di speciale.'
      : searchTerm
        ? 'Prova con un’altra parola o rimuovi qualche filtro.'
        : hasPrice
          ? 'Prova una fascia di prezzo diversa.'
          : 'Prova a rimuovere uno dei filtri attivi.';

  const subscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('submitting');
    try {
      await newsletter.subscribe(email);
      setStatus('success');
    } catch {
      setStatus('error');
    }
  };

  return (
    <div className={styles.empty} role="status">
      <svg
        className={styles.emptyIcon}
        width="64"
        height="64"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <circle cx="12" cy="14" r="7" />
        <polygon points="12,3 15,8 9,8" />
      </svg>
      {comingSoon && !failed && <span className={styles.soonBadge}>{COMING_SOON}</span>}
      <h3 className={styles.emptyTitle}>{heading}</h3>
      <p className={styles.emptyDesc}>{subline}</p>

      {failed && (
        <p className={styles.emptyHint}>
          <button className={styles.emptyLink} onClick={onRetry}>Riprova</button>
        </p>
      )}

      {!failed && (
        <p className={styles.emptyHint}>
          {hasPrice && !comingSoon ? (
            <button className={styles.emptyLink} onClick={onClearPrice}>Mostra tutti i prezzi</button>
          ) : (
            <Link className={styles.emptyLink} href="/prodotti">Vedi tutta la collezione</Link>
          )}
        </p>
      )}

      {comingSoon && !failed && (
        <form className={styles.waitlist} onSubmit={subscribe}>
          <label htmlFor="waitlist-email" className={styles.waitlistLabel}>
            Iscriviti alla newsletter per scoprire le novità
          </label>
          {status === 'success' ? (
            <p className={styles.waitlistSuccess} role="status">
              Grazie! Controlla la tua email per confermare l&apos;iscrizione.
            </p>
          ) : (
            <div className={styles.waitlistRow}>
              <input
                id="waitlist-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="tuaemail@esempio.it"
                className={styles.waitlistInput}
              />
              <button type="submit" className={styles.waitlistBtn} disabled={status === 'submitting'}>
                Iscriviti
              </button>
            </div>
          )}
          {status === 'error' && (
            <p className={styles.emptyHint} role="alert">Iscrizione non riuscita. Riprova più tardi.</p>
          )}
        </form>
      )}
    </div>
  );
}
