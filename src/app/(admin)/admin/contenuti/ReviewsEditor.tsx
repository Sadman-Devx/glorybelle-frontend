'use client';

import { useCallback, useEffect, useState } from 'react';
import Badge from '@/components/admin/Badge';
import Button from '@/components/admin/Button';
import { adminSiteContentApi, type AdminReview } from '@/lib/adminSiteContent';
import styles from './page.module.css';

/** Keep in sync with Review.HIDE_REASONS in the backend. */
const HIDE_REASONS = [
  { value: 'spam', label: 'Spam o pubblicità' },
  { value: 'offensive', label: 'Linguaggio offensivo o illecito' },
  { value: 'personal_data', label: 'Contiene dati personali' },
  { value: 'off_topic', label: 'Non riguarda il prodotto o l’acquisto' },
];

const message = (error: unknown, fallback: string) =>
  error instanceof Error ? error.message : fallback;

export default function ReviewsEditor({ canWrite }: { canWrite: boolean }) {
  const [items, setItems] = useState<AdminReview[] | null>(null);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [count, setCount] = useState(0);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    adminSiteContentApi
      .reviews(search, page)
      .then((response) => {
        setItems(response.results);
        setCount(response.count);
        setError(null);
      })
      .catch((e: unknown) => setError(message(e, 'Non è stato possibile caricare le recensioni.')));
  }, [search, page]);

  useEffect(() => load(), [load]);

  async function setVisibility(id: number, visible: boolean, reason?: string) {
    setPending(true);
    setError(null);
    try {
      await adminSiteContentApi.setReviewVisibility(id, visible, reason);
      load();
    } catch (e: unknown) {
      setError(message(e, 'Modifica non riuscita.'));
    } finally {
      setPending(false);
    }
  }

  const pageCount = Math.max(1, Math.ceil(count / 25));

  return (
    <div className={styles.editor}>
      <p className={styles.help}>
        Le recensioni degli acquirenti sono pubblicate subito. Puoi nasconderne una solo per uno dei
        motivi in elenco, mai perché la valutazione è bassa. Il testo del cliente non si può modificare.
      </p>
      <label className={styles.search}>
        <span>Cerca recensioni</span>
        <input type="search" value={search}
          onChange={(event) => { setSearch(event.currentTarget.value); setPage(1); }} />
      </label>
      {error && <p className={styles.error} role="alert">{error}</p>}
      {items === null && !error && <p className={styles.status} role="status">Caricamento…</p>}
      {items?.length === 0 && <p className={styles.status}>Nessuna recensione.</p>}
      <div className={styles.collection}>
        {items?.map((review) => (
          <article className={styles.card} key={review.id}>
            <div className={styles.cardHeading}>
              <h2>{'★'.repeat(review.rating)} {review.title}</h2>
              <Badge tone={review.visible ? 'success' : 'neutral'}>
                {review.visible ? 'Visibile' : 'Nascosta'}
              </Badge>
            </div>
            <p>{review.body}</p>
            <p className={styles.help}>
              {review.product_name} · {review.customer || 'cliente'}
              {review.verified_purchase ? ' · acquisto verificato' : ''}
              {' · '}{new Date(review.created_at).toLocaleDateString('it-IT')}
            </p>
            {canWrite && (review.visible ? (
              <label className={styles.field}>
                <span>Nascondi per motivo</span>
                <select value="" disabled={pending}
                  onChange={(event) => {
                    const reason = event.currentTarget.value;
                    if (reason) void setVisibility(review.id, false, reason);
                  }}>
                  <option value="">Scegli un motivo…</option>
                  {HIDE_REASONS.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
                </select>
              </label>
            ) : (
              <>
                <p className={styles.help}>
                  Motivo: {HIDE_REASONS.find((r) => r.value === review.hidden_reason)?.label ?? 'non indicato'}
                </p>
                <Button type="button" variant="secondary" disabled={pending}
                  onClick={() => void setVisibility(review.id, true)}>
                  Mostra di nuovo
                </Button>
              </>
            ))}
          </article>
        ))}
      </div>
      {pageCount > 1 && (
        <div className={styles.pagination}>
          <Button type="button" variant="ghost" disabled={page <= 1} onClick={() => setPage(page - 1)}>Precedente</Button>
          <span>Pagina {page} di {pageCount}</span>
          <Button type="button" variant="ghost" disabled={page >= pageCount} onClick={() => setPage(page + 1)}>Successiva</Button>
        </div>
      )}
    </div>
  );
}
