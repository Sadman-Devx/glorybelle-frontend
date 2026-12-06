import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import PageShell from '@/components/ui/PageShell';
import PageHeader from '@/components/ui/PageHeader';
import Prose from '@/components/ui/Prose';
import ReviewCard, { SummaryLine } from '@/components/reviews/ReviewCard';
import styles from '@/components/reviews/reviews.module.css';
import { fetchReviewPage } from '@/lib/reviewsServer';

export const metadata: Metadata = {
  title: 'Recensioni dei clienti',
  description: 'Tutte le recensioni dei clienti GLORYBELLE, di ogni valutazione.',
};

export default async function ReviewsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const requested = Number((await searchParams).page);
  const page = Number.isInteger(requested) && requested >= 1 && requested <= 1000 ? requested : 1;
  const data = await fetchReviewPage(page);
  if (!data && page > 1) redirect('/recensioni');

  return (
    <PageShell narrow>
      <PageHeader eyebrow="Clienti" title="Recensioni" lead="Le opinioni di chi ha acquistato un gioiello GLORYBELLE." />

      {!data && <p role="alert">Non è stato possibile caricare le recensioni. Riprova tra poco.</p>}
      {data && (
        <>
          <div className={styles.left}><SummaryLine summary={data.summary} /></div>
          {data.results.length === 0 && (
            <p className={styles.hint}>
              Ancora nessuna recensione. Hai acquistato un gioiello?{' '}
              <Link href="/account/ordini" className={styles.link}>Scrivi la prima</Link>.
            </p>
          )}
          <div className={styles.list}>
            {data.results.map((review) => (
              <ReviewCard key={review.id} review={review} showProduct />
            ))}
          </div>
          <div className={styles.actions}>
            {page > 1 && <Link href={`/recensioni?page=${page - 1}`} className="btn btn-secondary">Più recenti</Link>}
            {data.next && <Link href={`/recensioni?page=${page + 1}`} className="btn btn-secondary">Precedenti</Link>}
          </div>
        </>
      )}

      <div id="come-funziona">
        <Prose>
          <h2>Come funzionano le recensioni</h2>
          <ul>
            <li>Può scrivere solo chi ha effettuato l&apos;accesso e ha un ordine spedito con quel prodotto.</li>
            <li>La recensione è pubblicata subito, con qualsiasi valutazione.</li>
            <li>
              Possiamo nasconderla solo se è spam o pubblicità, se ha un linguaggio offensivo o illecito,
              se contiene dati personali o se non riguarda il prodotto o l&apos;acquisto.
            </li>
            <li>La media è la media aritmetica di tutte le recensioni visibili.</li>
            <li>La pagina iniziale mostra una selezione: le ultime tre con 4 o 5 stelle.</li>
          </ul>
        </Prose>
      </div>
    </PageShell>
  );
}
