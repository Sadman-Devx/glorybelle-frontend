import Link from 'next/link';
import type { Review, ReviewSummary } from '@/lib/types';
import styles from './reviews.module.css';

export function Stars({ rating }: { rating: number }) {
  const filled = Math.round(rating);
  return (
    <span className={styles.stars} role="img" aria-label={`${rating} stelle su 5`}>
      {'★'.repeat(filled)}
      <span className={styles.starsEmpty}>{'★'.repeat(5 - filled)}</span>
    </span>
  );
}

export function SummaryLine({ summary }: { summary: ReviewSummary }) {
  if (summary.average === null) return null;
  return (
    <p className={styles.summary}>
      <Stars rating={summary.average} />
      <span>
        {summary.average.toLocaleString('it-IT', { minimumFractionDigits: 1 })} su 5 ·{' '}
        {summary.count} {summary.count === 1 ? 'recensione' : 'recensioni'}
      </span>
    </p>
  );
}

export default function ReviewCard({ review, showProduct }: { review: Review; showProduct?: boolean }) {
  return (
    <article className={styles.card}>
      <Stars rating={review.rating} />
      <h3 className={styles.title}>{review.title}</h3>
      <p className={styles.body}>{review.body}</p>
      <footer className={styles.meta}>
        <strong>{review.author}</strong>
        {review.verified_purchase && <span className={styles.verified}>✓ Acquisto verificato</span>}
        <time dateTime={review.created_at}>
          {new Date(review.created_at).toLocaleDateString('it-IT', {
            year: 'numeric', month: 'long', day: 'numeric', timeZone: 'Europe/Rome',
          })}
        </time>
        {showProduct && (
          <Link href={`/prodotti/${review.product_slug}`} className={styles.link}>
            {review.product_name}
          </Link>
        )}
      </footer>
    </article>
  );
}
