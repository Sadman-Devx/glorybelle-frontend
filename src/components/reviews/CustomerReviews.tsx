import Link from 'next/link';
import RevealOnScroll from '@/components/animation/RevealOnScroll';
import { fetchReviewHighlights } from '@/lib/reviewsServer';
import ReviewCard, { SummaryLine } from './ReviewCard';
import styles from './reviews.module.css';

/** Home page: the latest three good reviews from verified buyers, labelled as a selection. */
export default async function CustomerReviews() {
  const data = await fetchReviewHighlights();
  if (!data) return null;
  const { results, summary } = data;

  return (
    <section className={styles.home} id="reviews" aria-label="Recensioni clienti">
      <div className="container">
        <RevealOnScroll>
          <div className={styles.header}>
            <span className="eyebrow eyebrow-line">Cosa dicono i clienti</span>
            <h2 className="heading-section">
              {summary.count === 0 ? 'Ancora nessuna recensione' : 'Le recensioni'}
            </h2>
            <SummaryLine summary={summary} />
          </div>
        </RevealOnScroll>

        {summary.count === 0 ? (
          <div className={styles.empty}>
            <p>
              Hai acquistato un gioiello GLORYBELLE? Raccontaci la tua esperienza: la tua potrebbe
              essere la prima.
            </p>
            <Link href="/account/ordini" className="btn btn-primary">Scrivi una recensione</Link>
          </div>
        ) : (
          <>
            {results.length > 0 && (
              <>
                <div className={styles.grid}>
                  {results.map((review) => (
                    <ReviewCard key={review.id} review={review} showProduct />
                  ))}
                </div>
                <p className={styles.note}>
                  Selezione: le ultime recensioni con 4 o 5 stelle di acquirenti verificati.
                </p>
              </>
            )}
            <div className={styles.actions}>
              <Link href="/recensioni" className="btn btn-secondary">Tutte le recensioni</Link>
              <Link href="/account/ordini" className="btn btn-primary">Scrivi una recensione</Link>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
