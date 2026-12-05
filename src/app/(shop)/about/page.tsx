import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import PageShell from '@/components/ui/PageShell';
import PageHeader from '@/components/ui/PageHeader';
import Prose from '@/components/ui/Prose';
import { fetchAbout } from '@/lib/siteContentServer';
import styles from './page.module.css';

export const metadata: Metadata = {
  title: 'Chi siamo',
  description:
    'GLORYBELLE: gioielleria artigianale italiana dal 1987. Gioielli fatti a mano in oro 18K e argento 925, con pietre tracciabili.',
};

export default async function AboutPage() {
  const about = await fetchAbout();
  const paragraphs = about.story.split(/\n\s*\n/).filter((p) => p.trim());

  return (
    <PageShell>
      <PageHeader eyebrow="Chi siamo" title={about.title} lead={about.lead} />

      {about.image_url && (
        <div className={styles.photo}>
          {/* Admin uploads are already resized WebP files, so no second optimisation. */}
          <Image
            src={about.image_url}
            alt={about.image_alt || about.title}
            fill
            unoptimized
            sizes="(max-width: 899px) 100vw, 1200px"
          />
        </div>
      )}

      <div className={styles.story}>
        <Prose>
          {paragraphs.map((paragraph, i) => (
            <p key={i}>{paragraph}</p>
          ))}
        </Prose>
      </div>

      <ul className={styles.values}>
        {about.values.map((v, i) => (
          <li key={i} className={styles.value}>
            <h2 className={styles.valueTitle}>{v.title}</h2>
            <p className={styles.valueText}>{v.text}</p>
          </li>
        ))}
      </ul>

      <div className={styles.cta}>
        <Link href="/prodotti" className="btn btn-primary">Scopri la collezione</Link>
        <Link href="/atelier" className="btn btn-secondary">Crea il tuo gioiello</Link>
      </div>
    </PageShell>
  );
}
