import type { Metadata } from 'next';
import { Suspense } from 'react';
import PageShell from '@/components/ui/PageShell';
import PageHeader from '@/components/ui/PageHeader';
import { phoneHref } from '@/lib/siteContent';
import { fetchSiteSettings } from '@/lib/siteContentServer';
import ContactForm from './ContactForm';
import styles from './page.module.css';

export const metadata: Metadata = {
  title: 'Contatti',
  description: 'Scrivici per informazioni sui gioielli, sul tuo ordine o per creare un gioiello su misura.',
};

export default async function ContactPage() {
  const settings = await fetchSiteSettings();

  return (
    <PageShell>
      <PageHeader
        eyebrow="Contatti"
        title="Parliamone"
        lead="Una domanda su un gioiello, sul tuo ordine o un'idea da realizzare? Scrivici: ti rispondiamo volentieri."
      />

      <div className={styles.layout}>
        <aside className={styles.info}>
          <div className={styles.infoItem}>
            <h2 className={styles.infoLabel}>Email</h2>
            <a href={`mailto:${settings.contact_email}`} className={styles.infoValue}>{settings.contact_email}</a>
          </div>
          <div className={styles.infoItem}>
            <h2 className={styles.infoLabel}>Telefono</h2>
            <a href={phoneHref(settings.contact_phone)} className={styles.infoValue}>{settings.contact_phone}</a>
            <p className={styles.infoNote}>{settings.contact_hours}</p>
          </div>
          <p className={styles.infoNote}>
            Per i resi, indica sempre il numero d&apos;ordine: ci aiuta a risponderti più in fretta.
          </p>
        </aside>

        <Suspense fallback={null}>
          <ContactForm />
        </Suspense>
      </div>
    </PageShell>
  );
}
