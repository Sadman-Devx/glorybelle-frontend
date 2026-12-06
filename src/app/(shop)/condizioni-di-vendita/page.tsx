import type { Metadata } from 'next';
import Link from 'next/link';
import SellerDetails from '@/components/legal/SellerDetails';
import PageShell from '@/components/ui/PageShell';
import PageHeader from '@/components/ui/PageHeader';
import Prose from '@/components/ui/Prose';
import styles from '@/components/ui/Prose.module.css';
import { fetchSiteSettings, fetchTerms } from '@/lib/siteContentServer';
import { DEFAULT_TERMS, termsBlocks } from '@/lib/terms';

export const metadata: Metadata = {
  title: 'Condizioni di vendita',
  description: 'Ordini, pagamenti, consegna, diritto di recesso e garanzia dei gioielli GLORYBELLE.',
};

export default async function TermsPage() {
  const [settings, terms] = await Promise.all([fetchSiteSettings(), fetchTerms()]);

  return (
    <PageShell narrow>
      <PageHeader
        eyebrow="Informazioni legali"
        title="Condizioni di vendita"
        lead="Cosa succede quando acquisti un gioiello GLORYBELLE e quali sono i tuoi diritti."
      />
      {terms.body && terms.updated_at && (
        <p className={styles.meta}>
          Ultimo aggiornamento:{' '}
          {new Date(terms.updated_at).toLocaleDateString('it-IT', {
            year: 'numeric', month: 'long', day: 'numeric', timeZone: 'Europe/Rome',
          })}
        </p>
      )}
      <Prose>
        <h2>Venditore</h2>
        <SellerDetails settings={settings} />
        {termsBlocks(terms.body || DEFAULT_TERMS).map((block, index) =>
          block.heading ? <h2 key={index}>{block.text}</h2> : <p key={index}>{block.text}</p>,
        )}
        <p>
          <Link href="/recesso">Recedi dal contratto qui</Link> ·{' '}
          <Link href="/shipping">Spedizioni e resi</Link> · <Link href="/privacy">Privacy</Link>
        </p>
      </Prose>
    </PageShell>
  );
}
