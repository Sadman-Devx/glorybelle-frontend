import type { Metadata } from 'next';
import Link from 'next/link';
import PageShell from '@/components/ui/PageShell';
import PageHeader from '@/components/ui/PageHeader';
import Prose from '@/components/ui/Prose';
import { DEFAULT_SHIPPING, paragraphs } from '@/lib/siteContent';
import { fetchShipping, fetchSiteSettings } from '@/lib/siteContentServer';

const DEFAULT_DESCRIPTION =
  'Spedizione assicurata gratuita in tutta Italia e reso gratuito entro 30 giorni. Tutte le informazioni su consegna, resi e garanzia.';

export async function generateMetadata(): Promise<Metadata> {
  const page = await fetchShipping();
  // Once the texts are edited, the built-in promises may no longer be true.
  const edited = Object.values(page).some((value) => value.length > 0);
  return {
    title: page.title || DEFAULT_SHIPPING.title,
    description: edited ? page.lead || DEFAULT_SHIPPING.lead : DEFAULT_DESCRIPTION,
  };
}

function Paragraphs({ text }: { text: string }) {
  return paragraphs(text).map((part, index) => <p key={index}>{part}</p>);
}

/*
 * Each section shows the admin text when one is saved, else the built-in text.
 * NOTE: the built-in policy text uses only what the site already promises
 * (free insured shipping in Italy, free 30-day returns, certificate of
 * authenticity). Confirm delivery times and return conditions before launch.
 */
export default async function ShippingPage() {
  const [{ contact_email: contactEmail }, page] = await Promise.all([
    fetchSiteSettings(),
    fetchShipping(),
  ]);

  return (
    <PageShell narrow>
      <PageHeader
        eyebrow="Informazioni"
        title={page.title || DEFAULT_SHIPPING.title}
        lead={page.lead || DEFAULT_SHIPPING.lead}
      />

      <Prose>
        <h2>Spedizione</h2>
        {page.shipping_text ? (
          <Paragraphs text={page.shipping_text} />
        ) : (
          <>
            <p>
              La <strong>spedizione assicurata è gratuita in tutta Italia</strong>. Ogni gioiello viene
              imballato con cura e spedito con assicurazione, così è protetto per tutto il viaggio.
            </p>
            <p>
              Dopo l&apos;ordine ricevi un&apos;email di conferma all&apos;indirizzo che hai indicato.
              Puoi consultare lo stato dei tuoi ordini nella sezione{' '}
              <Link href="/account/ordini">I miei ordini</Link>.
            </p>
            <p>
              Per informazioni sulle spedizioni verso altri Paesi, scrivici a{' '}
              <a href={`mailto:${contactEmail}`}>{contactEmail}</a>.
            </p>
          </>
        )}

        <h2>Resi</h2>
        {page.returns_text ? (
          <Paragraphs text={page.returns_text} />
        ) : (
          <p>
            Se il gioiello non ti convince, puoi restituirlo <strong>gratuitamente entro 30 giorni</strong>{' '}
            dalla consegna.
          </p>
        )}
        {page.return_steps.length > 0 ? (
          <ol>
            {page.return_steps.map((step, index) => (
              <li key={index}>{step}</li>
            ))}
          </ol>
        ) : (
          <ol>
            <li>
              <Link href="/contact">Contattaci</Link> indicando il numero d&apos;ordine e il motivo del
              reso.
            </li>
            <li>Ti spiegheremo come preparare e spedire il pacco.</li>
            <li>
              Restituisci il gioiello nelle condizioni originali, con la confezione e il certificato di
              autenticità.
            </li>
            <li>Una volta verificato il reso, ti rimborsiamo con lo stesso metodo di pagamento.</li>
          </ol>
        )}

        <p>
          Per il diritto di recesso di legge puoi usare la funzione online{' '}
          <Link href="/recesso">Recedi dal contratto qui</Link>.
        </p>

        <h3>Gioielli su misura</h3>
        {page.custom_text ? (
          <Paragraphs text={page.custom_text} />
        ) : (
          <p>
            I gioielli creati su misura nel nostro <Link href="/atelier">Atelier</Link> sono realizzati
            appositamente per te e, per legge, non rientrano nel diritto di recesso.
          </p>
        )}

        <h2>Autenticità e garanzia</h2>
        {page.warranty_text ? (
          <Paragraphs text={page.warranty_text} />
        ) : (
          <p>
            Ogni gioiello GLORYBELLE è accompagnato da un certificato di autenticità. Se riscontri un
            difetto di fabbricazione, scrivici: ci occuperemo noi di trovare la soluzione migliore.
          </p>
        )}

        <h2>Hai ancora dubbi?</h2>
        <p>
          Siamo a tua disposizione: vai alla pagina <Link href="/contact">Contatti</Link> e scrivici.
        </p>
      </Prose>
    </PageShell>
  );
}
