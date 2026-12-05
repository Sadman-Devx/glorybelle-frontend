import Image from 'next/image';
import Link from 'next/link';
import RevealOnScroll from '@/components/animation/RevealOnScroll';
import { fetchHomeCraft } from '@/lib/siteContentServer';
import styles from '@/app/(shop)/page.module.css';

/** "Tradizione Artigianale" block; texts and photo come from the admin panel. */
export default async function CraftSection() {
  const craft = await fetchHomeCraft();

  return (
    <section className={`section ${styles.craft}`}>
      <div className="container">
        <RevealOnScroll>
          <div className={styles.craftInner}>
            <div className={styles.craftText}>
              <span className={`eyebrow eyebrow-line ${styles.craftEyebrow}`}>{craft.eyebrow}</span>
              <h2 className={`heading-section ${styles.craftHeading}`}>{craft.title}</h2>
              <p className={styles.craftDesc}>{craft.text}</p>
              <Link href="/about" className="btn btn-gold">{craft.button_label}</Link>
            </div>
            <div className={styles.craftImage}>
              {craft.image_url ? (
                <Image
                  src={craft.image_url}
                  alt={craft.image_alt}
                  fill
                  unoptimized
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className={styles.craftPhoto}
                />
              ) : (
                <div className={styles.craftImagePlaceholder}>
                  <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                  </svg>
                  <span>Foto in arrivo</span>
                </div>
              )}
            </div>
          </div>
        </RevealOnScroll>
      </div>
    </section>
  );
}
