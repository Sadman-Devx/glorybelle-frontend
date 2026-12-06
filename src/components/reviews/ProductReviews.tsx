'use client';

import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { apiErrorMessage, reviews } from '@/lib/api';
import type { Review, ReviewEligibility, ReviewSummary } from '@/lib/types';
import ReviewCard, { SummaryLine } from './ReviewCard';
import styles from './reviews.module.css';

/** All reviews of one product, whatever the rating, plus the form for buyers. */
export default function ProductReviews({ slug }: { slug: string }) {
  const { user, loading: authLoading } = useAuth();
  const [items, setItems] = useState<Review[]>([]);
  const [summary, setSummary] = useState<ReviewSummary | null>(null);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [failed, setFailed] = useState(false);
  const [eligibility, setEligibility] = useState<ReviewEligibility | null>(null);
  const [version, setVersion] = useState(0);
  const [notice, setNotice] = useState<string | null>(null);
  const ref = useRef<HTMLElement>(null);

  const load = useCallback(
    (nextPage: number) => {
      reviews
        .list(slug, nextPage)
        .then((data) => {
          setItems((current) => (nextPage === 1 ? data.results : [...current, ...data.results]));
          setSummary(data.summary);
          setHasMore(Boolean(data.next));
          setPage(nextPage);
          setFailed(false);
        })
        .catch(() => setFailed(true));
    },
    [slug],
  );

  useEffect(() => load(1), [load, version]);

  useEffect(() => {
    if (!user) return undefined;
    let active = true;
    reviews
      .eligibility(slug)
      .then((data) => { if (active) setEligibility(data); })
      .catch(() => { if (active) setEligibility(null); });
    return () => { active = false; };
  }, [slug, user, version]);

  // The product loads in the browser, so "#recensioni" has to be applied by hand.
  useEffect(() => {
    if (window.location.hash === '#recensioni') ref.current?.scrollIntoView();
  }, []);

  return (
    <section className={`container ${styles.product}`} id="recensioni" ref={ref}>
      <h2 className="heading-section">Recensioni</h2>
      {summary && <SummaryLine summary={summary} />}
      {notice && <p className={styles.success} role="status">{notice}</p>}

      {!authLoading && !user && (
        <p className={styles.hint}>
          Hai acquistato questo gioiello?{' '}
          <Link href={`/login?next=/prodotti/${slug}`} className={styles.link}>Accedi per recensirlo</Link>.
        </p>
      )}
      {user && eligibility?.reason === 'not_purchased' && (
        <p className={styles.hint}>
          Puoi recensire questo gioiello dopo la spedizione del tuo ordine.
        </p>
      )}
      {user && eligibility?.can_review && (
        <ReviewForm
          slug={slug}
          onSent={(message) => {
            setNotice(message);
            setEligibility(null);
            setVersion((value) => value + 1);
          }}
        />
      )}

      {failed && <p className={styles.error} role="alert">Non è stato possibile caricare le recensioni.</p>}
      {summary?.count === 0 && (
        <p className={styles.hint}>Questo gioiello non ha ancora recensioni.</p>
      )}
      <div className={styles.list}>
        {items.map((review) => <ReviewCard key={review.id} review={review} />)}
      </div>
      {hasMore && (
        <button type="button" className="btn btn-secondary" onClick={() => load(page + 1)}>
          Mostra altre recensioni
        </button>
      )}
      <p className={styles.note}>
        <Link href="/recensioni#come-funziona" className={styles.link}>Come funzionano le recensioni</Link>
      </p>
    </section>
  );
}

function ReviewForm({ slug, onSent }: { slug: string; onSent: (message: string) => void }) {
  const [rating, setRating] = useState(0);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!rating) {
      setError('Scegli da 1 a 5 stelle.');
      return;
    }
    if (!title.trim() || !body.trim()) {
      setError('Scrivi un titolo e la tua esperienza.');
      return;
    }
    setPending(true);
    setError(null);
    try {
      const response = await reviews.create(slug, { rating, title: title.trim(), body: body.trim() });
      onSent(response.message);
    } catch (e: unknown) {
      setError(apiErrorMessage(e, 'Invio non riuscito. Riprova.'));
      setPending(false);
    }
  }

  return (
    <form className={styles.form} onSubmit={submit}>
      <fieldset className={styles.rating}>
        <legend>La tua valutazione</legend>
        {[1, 2, 3, 4, 5].map((value) => (
          <label key={value} className={value <= rating ? styles.starOn : styles.starOff}>
            <input type="radio" name="rating" value={value} checked={rating === value}
              onChange={() => setRating(value)} />
            <span aria-hidden="true">★</span>
            <span className={styles.srOnly}>{value} {value === 1 ? 'stella' : 'stelle'}</span>
          </label>
        ))}
      </fieldset>
      <label className={styles.field}>
        <span>Titolo</span>
        <input value={title} maxLength={200} required onChange={(e) => setTitle(e.target.value)} />
      </label>
      <label className={styles.field}>
        <span>La tua esperienza</span>
        <textarea value={body} rows={4} maxLength={2000} required onChange={(e) => setBody(e.target.value)} />
      </label>
      <p className={styles.note}>
        La recensione è pubblicata subito, con il tuo nome e l&apos;iniziale del cognome. Non inserire
        dati personali.
      </p>
      {error && <p className={styles.error} role="alert">{error}</p>}
      <button type="submit" className="btn btn-primary" disabled={pending}>
        {pending ? 'Invio…' : 'Pubblica recensione'}
      </button>
    </form>
  );
}
