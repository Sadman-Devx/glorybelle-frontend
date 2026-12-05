import type { Metadata } from 'next';
import Link from 'next/link';
import PageShell from '@/components/ui/PageShell';
import PageHeader from '@/components/ui/PageHeader';
import { fetchAtelier } from '@/lib/siteContentServer';
import styles from './atelier.module.css';

export const metadata: Metadata = {
  title: 'Atelier: crea il tuo gioiello',
  description:
    'Crea un gioiello su misura con GLORYBELLE: anelli, collane e orecchini disegnati con te e realizzati a mano in oro 18K e argento 925.',
};

export default async function AtelierPage() {
  const atelier = await fetchAtelier();

  return (
    <PageShell>
      <PageHeader
        eyebrow="Atelier"
        title={atelier.title}
        lead={atelier.lead}
      />

      <ul className={styles.cards}>
        {atelier.types.map((t) => (
          <li key={t.slug}>
            <Link href={`/atelier/${t.slug}`} className={styles.card}>
              <h2 className={styles.cardTitle}>{t.plural}</h2>
              <p className={styles.cardText}>{t.lead}</p>
              <span className={styles.cardLink}>Scopri di più →</span>
            </Link>
          </li>
        ))}
      </ul>

      <h2 className={styles.sectionTitle}>Come funziona</h2>
      <ol className={styles.steps}>
        {atelier.steps.map((s, i) => (
          <li key={i} className={styles.step}>
            <h3 className={styles.stepTitle}>{s.title}</h3>
            <p className={styles.stepText}>{s.text}</p>
          </li>
        ))}
      </ol>

      <div className={styles.cta}>
        <Link href="/contact?oggetto=atelier" className="btn btn-primary">Inizia il tuo progetto</Link>
        <Link href="/prodotti" className="btn btn-secondary">Vedi la collezione</Link>
      </div>
    </PageShell>
  );
}
