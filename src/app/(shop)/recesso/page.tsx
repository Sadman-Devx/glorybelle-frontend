import type { Metadata } from 'next';
import Link from 'next/link';
import PageShell from '@/components/ui/PageShell';
import PageHeader from '@/components/ui/PageHeader';
import { fetchSiteSettings } from '@/lib/siteContentServer';
import WithdrawalForm from './WithdrawalForm';
import styles from './page.module.css';

export const metadata: Metadata = {
  title: 'Recedi dal contratto',
  description: 'Esercita online il diritto di recesso su un ordine GLORYBELLE, anche senza account.',
};

export default async function WithdrawalPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { ordine } = await searchParams;
  const { contact_email: contactEmail } = await fetchSiteSettings();

  return (
    <PageShell narrow>
      <PageHeader
        eyebrow="Diritto di recesso"
        title="Recedi dal contratto"
        lead="Compila i dati, controlla il riepilogo e conferma. Non serve un account né indicare un motivo."
      />
      <WithdrawalForm
        initialOrder={typeof ordine === 'string' ? ordine.slice(0, 60) : ''}
        contactEmail={contactEmail}
      />
      <p className={styles.note}>
        Termini, rimborsi ed eccezioni (ad esempio i gioielli su misura) sono nelle{' '}
        <Link href="/condizioni-di-vendita">Condizioni di vendita</Link>.
      </p>
    </PageShell>
  );
}
