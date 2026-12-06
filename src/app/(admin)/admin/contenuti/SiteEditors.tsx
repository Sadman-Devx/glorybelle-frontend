'use client';

import { useCallback, useEffect, useState, type FormEvent } from 'react';
import Button from '@/components/admin/Button';
import MediaPicker, { type MediaAssetSelection } from '@/components/admin/MediaPicker';
import { adminSiteContentApi } from '@/lib/adminSiteContent';
import { ATELIER_STEPS, ATELIER_TYPES } from '@/lib/atelier';
import {
  COMPANY_FIELDS,
  DEFAULT_ABOUT,
  DEFAULT_ATELIER_HEADER,
  DEFAULT_HOME_CRAFT,
  DEFAULT_SETTINGS,
  DEFAULT_SHIPPING,
  atelierTypeDefaults,
  type AboutValue,
  type AtelierData,
  type AtelierSlug,
  type AtelierStep,
  type AtelierTypeText,
  type ShippingData,
  type SiteSettingsData,
  type TermsData,
} from '@/lib/siteContent';
import { DEFAULT_TERMS } from '@/lib/terms';
import styles from './page.module.css';

const message = (error: unknown, fallback: string) =>
  error instanceof Error ? error.message : fallback;

/** Load once, edit locally, save the whole record. */
function useRecord<T>(load: () => Promise<T>) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const reload = useCallback(() => {
    load()
      .then((loaded) => {
        setData(loaded);
        setError(null);
      })
      .catch((e: unknown) => setError(message(e, 'Non è stato possibile caricare i contenuti.')));
  }, [load]);

  useEffect(() => reload(), [reload]);

  const change = (patch: Partial<T>) => {
    setNotice(null);
    setData((current) => (current ? { ...current, ...patch } : current));
  };

  async function save(request: () => Promise<T>) {
    setPending(true);
    setError(null);
    setNotice(null);
    try {
      setData(await request());
      setNotice('Salvato. Il sito si aggiorna entro circa un minuto.');
    } catch (e: unknown) {
      setError(message(e, 'Salvataggio non riuscito.'));
    } finally {
      setPending(false);
    }
  }

  return { data, error, notice, pending, change, save, reload };
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  maxLength,
  rows,
  type = 'text',
  pattern,
  title,
  required,
  disabled,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  maxLength: number;
  rows?: number;
  type?: string;
  pattern?: string;
  title?: string;
  required?: boolean;
  disabled: boolean;
}) {
  const props = {
    value,
    placeholder,
    maxLength,
    disabled,
    title,
    required,
    onChange: (event: { currentTarget: { value: string } }) => onChange(event.currentTarget.value),
  };
  return (
    <label className={styles.field}>
      <span>{label}</span>
      {rows ? <textarea rows={rows} {...props} /> : <input type={type} pattern={pattern} {...props} />}
    </label>
  );
}

function Status({ error, notice }: { error: string | null; notice: string | null }) {
  return (
    <>
      {notice && <p className={styles.notice} role="status">{notice}</p>}
      {error && <p className={styles.error} role="alert">{error}</p>}
    </>
  );
}

function LoadState({ error, onRetry }: { error: string | null; onRetry: () => void }) {
  if (!error) return <p className={styles.status} role="status">Caricamento…</p>;
  return (
    <div className={styles.editor}>
      <p className={styles.error} role="alert">{error}</p>
      <Button type="button" variant="secondary" onClick={onRetry}>Riprova</Button>
    </div>
  );
}

export function SettingsEditor({ canWrite }: { canWrite: boolean }) {
  const { data, error, notice, pending, change, save, reload } =
    useRecord<SiteSettingsData>(adminSiteContentApi.settings);
  if (!data) return <LoadState error={error} onRetry={reload} />;
  const disabled = !canWrite || pending;

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!data) return;
    void save(() => adminSiteContentApi.saveSettings({
      ...data,
      announcements: data.announcements.map((line) => line.trim()).filter(Boolean),
    }));
  }

  return (
    <div className={styles.editor}>
      <p className={styles.help}>
        Un contatto vuoto mostra il valore predefinito (in grigio). Per gli annunci: se ne scrivi
        almeno uno, compaiono solo quelli scritti.
      </p>
      <form className={styles.card} onSubmit={submit}>
        <h2>Contatti</h2>
        <div className={styles.fields}>
          <Field label="Email" type="email" maxLength={254} disabled={disabled}
            value={data.contact_email} placeholder={DEFAULT_SETTINGS.contact_email}
            onChange={(contact_email) => change({ contact_email })} />
          <Field label="Telefono" type="tel" maxLength={40} disabled={disabled}
            pattern={'[0-9+\\(\\) .\\-]*'} title="Usa solo cifre, spazi e i simboli + ( ) . -"
            value={data.contact_phone} placeholder={DEFAULT_SETTINGS.contact_phone}
            onChange={(contact_phone) => change({ contact_phone })} />
          <Field label="Orari" maxLength={120} disabled={disabled}
            value={data.contact_hours} placeholder={DEFAULT_SETTINGS.contact_hours}
            onChange={(contact_hours) => change({ contact_hours })} />
          <Field label="Numero WhatsApp" type="tel" maxLength={30} disabled={disabled}
            pattern={'\\+[0-9 .\\(\\)\\-]{8,}'} title="Con il prefisso internazionale, es. +39 333 1234567"
            value={data.whatsapp_number} placeholder="+39 … (vuoto: il pulsante porta a Contatti)"
            onChange={(whatsapp_number) => change({ whatsapp_number })} />
        </div>
        <h2>Dati dell&apos;azienda</h2>
        <p className={styles.help}>
          Compaiono in fondo al sito, nella privacy e nelle condizioni di vendita. Scrivi solo dati
          veri; un campo vuoto non viene mostrato.
        </p>
        <div className={styles.fields}>
          {COMPANY_FIELDS.map((field) => (
            <Field key={field.key} label={field.label} maxLength={field.max} disabled={disabled}
              type={field.key === 'pec' ? 'email' : 'text'} value={data[field.key]}
              onChange={(value) => change({ [field.key]: value })} />
          ))}
          <Field label="Indirizzo per i resi" maxLength={300} disabled={disabled}
            value={data.return_address}
            onChange={(return_address) => change({ return_address })} />
        </div>
        <h2>Barra annunci</h2>
        <div className={styles.fields}>
          {[0, 1, 2, 3, 4].map((index) => (
            <Field key={index} label={`Annuncio ${index + 1}`} maxLength={120} disabled={disabled}
              value={data.announcements[index] ?? ''}
              placeholder={DEFAULT_SETTINGS.announcements[index]}
              onChange={(line) => {
                // Keep positions while typing; blank lines are dropped on save.
                const next = Array.from(
                  { length: Math.max(data.announcements.length, index + 1) },
                  (_, i) => data.announcements[i] ?? '',
                );
                next[index] = line;
                change({ announcements: next });
              }} />
          ))}
        </div>
        <Status error={error} notice={notice} />
        {canWrite && (
          <Button type="submit" disabled={pending}>
            {pending ? 'Salvataggio…' : 'Salva impostazioni'}
          </Button>
        )}
      </form>
    </div>
  );
}

export function AboutEditor({ canWrite }: { canWrite: boolean }) {
  const { data, error, notice, pending, change, save, reload } =
    useRecord(adminSiteContentApi.about);
  if (!data) return <LoadState error={error} onRetry={reload} />;
  const disabled = !canWrite || pending;
  const values: AboutValue[] = [0, 1, 2].map((i) => data.values[i] ?? { title: '', text: '' });
  const setValue = (index: number, patch: Partial<AboutValue>) =>
    change({ values: values.map((v, i) => (i === index ? { ...v, ...patch } : v)) });
  const selectImage = (image: MediaAssetSelection | null) =>
    change({ image, image_asset_id: image?.id ?? null });

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!data) return;
    const filled = values.filter((v) => v.title.trim() || v.text.trim());
    void save(() => adminSiteContentApi.saveAbout({
      title: data.title,
      lead: data.lead,
      story: data.story,
      values: filled,
      image_asset_id: data.image_asset_id,
    }));
  }

  return (
    <div className={styles.editor}>
      <p className={styles.help}>
        Un campo vuoto mostra il testo predefinito. Nella storia, una riga vuota inizia un nuovo paragrafo.
      </p>
      <form className={styles.card} onSubmit={submit}>
        <h2>Pagina Chi siamo</h2>
        <div className={styles.fields}>
          <Field label="Titolo" maxLength={200} disabled={disabled} value={data.title}
            placeholder={DEFAULT_ABOUT.title} onChange={(title) => change({ title })} />
          <Field label="Introduzione" rows={3} maxLength={500} disabled={disabled} value={data.lead}
            placeholder={DEFAULT_ABOUT.lead} onChange={(lead) => change({ lead })} />
          <Field label="Storia" rows={10} maxLength={6000} disabled={disabled} value={data.story}
            placeholder={DEFAULT_ABOUT.story} onChange={(story) => change({ story })} />
        </div>
        <MediaPicker label="Immagine della pagina" selected={data.image} disabled={disabled}
          onSelect={selectImage} />
        {canWrite && data.image && (
          <Button type="button" variant="ghost" disabled={pending} onClick={() => selectImage(null)}>
            Rimuovi immagine
          </Button>
        )}
        <h2>I tre valori</h2>
        <p className={styles.help}>Per ogni riquadro compila sia titolo sia testo.</p>
        {values.map((value, index) => (
          <div className={styles.fields} key={index}>
            <Field label={`Valore ${index + 1} · titolo`} maxLength={80} disabled={disabled}
              required={Boolean(value.text.trim())} value={value.title} placeholder={DEFAULT_ABOUT.values[index].title}
              onChange={(title) => setValue(index, { title })} />
            <Field label={`Valore ${index + 1} · testo`} rows={2} maxLength={400} disabled={disabled}
              required={Boolean(value.title.trim())} value={value.text} placeholder={DEFAULT_ABOUT.values[index].text}
              onChange={(text) => setValue(index, { text })} />
          </div>
        ))}
        <Status error={error} notice={notice} />
        {canWrite && (
          <Button type="submit" disabled={pending}>
            {pending ? 'Salvataggio…' : 'Salva pagina'}
          </Button>
        )}
      </form>
    </div>
  );
}

function SaveButton({ canWrite, pending, label }: { canWrite: boolean; pending: boolean; label: string }) {
  if (!canWrite) return null;
  return (
    <Button type="submit" disabled={pending}>
      {pending ? 'Salvataggio…' : label}
    </Button>
  );
}

export function HomeCraftEditor({ canWrite }: { canWrite: boolean }) {
  const { data, error, notice, pending, change, save, reload } =
    useRecord(adminSiteContentApi.homeCraft);
  if (!data) return <LoadState error={error} onRetry={reload} />;
  const disabled = !canWrite || pending;
  const selectImage = (image: MediaAssetSelection | null) =>
    change({ image, image_asset_id: image?.id ?? null });

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!data) return;
    void save(() => adminSiteContentApi.saveHomeCraft({
      eyebrow: data.eyebrow,
      title: data.title,
      text: data.text,
      button_label: data.button_label,
      image_asset_id: data.image_asset_id,
    }));
  }

  return (
    <div className={styles.editor}>
      <p className={styles.help}>
        La sezione artigianale della pagina iniziale. Un campo vuoto mostra il testo predefinito;
        senza immagine compare “Foto in arrivo”. Il pulsante porta a Chi siamo.
      </p>
      <form className={styles.card} onSubmit={submit}>
        <h2>Tradizione Artigianale</h2>
        <div className={styles.fields}>
          <Field label="Occhiello" maxLength={80} disabled={disabled} value={data.eyebrow}
            placeholder={DEFAULT_HOME_CRAFT.eyebrow} onChange={(eyebrow) => change({ eyebrow })} />
          <Field label="Titolo" maxLength={120} disabled={disabled} value={data.title}
            placeholder={DEFAULT_HOME_CRAFT.title} onChange={(title) => change({ title })} />
          <Field label="Testo" rows={5} maxLength={600} disabled={disabled} value={data.text}
            placeholder={DEFAULT_HOME_CRAFT.text} onChange={(text) => change({ text })} />
          <Field label="Testo del pulsante" maxLength={40} disabled={disabled} value={data.button_label}
            placeholder={DEFAULT_HOME_CRAFT.button_label}
            onChange={(button_label) => change({ button_label })} />
        </div>
        <MediaPicker label="Foto artigianato (orizzontale, 4:3)" selected={data.image}
          disabled={disabled} onSelect={selectImage} />
        {canWrite && data.image && (
          <Button type="button" variant="ghost" disabled={pending} onClick={() => selectImage(null)}>
            Rimuovi immagine
          </Button>
        )}
        <Status error={error} notice={notice} />
        <SaveButton canWrite={canWrite} pending={pending} label="Salva sezione" />
      </form>
    </div>
  );
}

const ATELIER_TYPE_INPUTS: { key: keyof AtelierTypeText; label: string; max: number; rows?: number }[] = [
  { key: 'title', label: 'Titolo', max: 120 },
  { key: 'lead', label: 'Descrizione', max: 400, rows: 3 },
  { key: 'metals', label: 'Metallo', max: 200 },
  { key: 'stones', label: 'Pietra', max: 200 },
  { key: 'customisation', label: 'Personalizzazione', max: 200 },
  { key: 'cta', label: 'Testo del pulsante', max: 60 },
];

export function AtelierEditor({ canWrite }: { canWrite: boolean }) {
  const { data, error, notice, pending, change, save, reload } =
    useRecord<AtelierData>(adminSiteContentApi.atelier);
  if (!data) return <LoadState error={error} onRetry={reload} />;
  const disabled = !canWrite || pending;
  const setType = (slug: AtelierSlug, patch: Partial<AtelierTypeText>) =>
    change({ types: { ...data.types, [slug]: { ...data.types[slug], ...patch } } });
  const setStep = (index: number, patch: Partial<AtelierStep>) =>
    change({ steps: data.steps.map((step, i) => (i === index ? { ...step, ...patch } : step)) });

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!data) return;
    void save(() => adminSiteContentApi.saveAtelier(data));
  }

  return (
    <div className={styles.editor}>
      <p className={styles.help}>Un campo vuoto mostra il testo predefinito (in grigio).</p>
      <form className={styles.card} onSubmit={submit}>
        <h2>Pagina Atelier</h2>
        <div className={styles.fields}>
          <Field label="Titolo" maxLength={200} disabled={disabled} value={data.title}
            placeholder={DEFAULT_ATELIER_HEADER.title} onChange={(title) => change({ title })} />
          <Field label="Introduzione" rows={3} maxLength={500} disabled={disabled} value={data.lead}
            placeholder={DEFAULT_ATELIER_HEADER.lead} onChange={(lead) => change({ lead })} />
        </div>
        {ATELIER_TYPES.map((type) => {
          const slug = type.slug as AtelierSlug;
          const defaults = atelierTypeDefaults(type);
          return (
            <fieldset className={styles.group} key={slug}>
              <legend>{type.plural}</legend>
              <div className={styles.fields}>
                {ATELIER_TYPE_INPUTS.map((input) => (
                  <Field key={input.key} label={`${type.plural} · ${input.label}`} rows={input.rows}
                    maxLength={input.max} disabled={disabled} value={data.types[slug][input.key]}
                    placeholder={defaults[input.key]}
                    onChange={(value) => setType(slug, { [input.key]: value })} />
                ))}
              </div>
            </fieldset>
          );
        })}
        <h2>Come funziona</h2>
        {data.steps.map((step, index) => (
          <div className={styles.fields} key={index}>
            <Field label={`Passo ${index + 1} · titolo`} maxLength={80} disabled={disabled}
              value={step.title} placeholder={ATELIER_STEPS[index].title}
              onChange={(title) => setStep(index, { title })} />
            <Field label={`Passo ${index + 1} · testo`} rows={2} maxLength={400} disabled={disabled}
              value={step.text} placeholder={ATELIER_STEPS[index].text}
              onChange={(text) => setStep(index, { text })} />
          </div>
        ))}
        <Status error={error} notice={notice} />
        <SaveButton canWrite={canWrite} pending={pending} label="Salva Atelier" />
      </form>
    </div>
  );
}

const SHIPPING_SECTIONS: {
  key: 'shipping_text' | 'returns_text' | 'custom_text' | 'warranty_text';
  label: string;
  max: number;
}[] = [
  { key: 'shipping_text', label: 'Spedizione', max: 4000 },
  { key: 'returns_text', label: 'Resi · introduzione', max: 2000 },
  { key: 'custom_text', label: 'Gioielli su misura', max: 2000 },
  { key: 'warranty_text', label: 'Autenticità e garanzia', max: 2000 },
];

export function ShippingEditor({ canWrite }: { canWrite: boolean }) {
  const { data, error, notice, pending, change, save, reload } =
    useRecord<ShippingData>(adminSiteContentApi.shipping);
  if (!data) return <LoadState error={error} onRetry={reload} />;
  const disabled = !canWrite || pending;

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!data) return;
    void save(() => adminSiteContentApi.saveShipping({
      ...data,
      return_steps: data.return_steps.map((step) => step.trim()).filter(Boolean),
    }));
  }

  return (
    <div className={styles.editor}>
      <p className={styles.help}>
        Una sezione vuota mantiene il testo predefinito. Un testo personalizzato è solo testo, senza
        link; una riga vuota inizia un nuovo paragrafo. Sono condizioni di vendita: falle controllare
        prima di pubblicarle. Annunci, descrizioni dei prodotti e altre pagine vanno aggiornati a parte.
      </p>
      <form className={styles.card} onSubmit={submit}>
        <h2>Spedizioni e resi</h2>
        <div className={styles.fields}>
          <Field label="Titolo" maxLength={200} disabled={disabled} value={data.title}
            placeholder={DEFAULT_SHIPPING.title} onChange={(title) => change({ title })} />
          <Field label="Introduzione" rows={3} maxLength={500} disabled={disabled} value={data.lead}
            placeholder={DEFAULT_SHIPPING.lead} onChange={(lead) => change({ lead })} />
          {SHIPPING_SECTIONS.map((section) => (
            <Field key={section.key} label={section.label} rows={4} maxLength={section.max}
              disabled={disabled} value={data[section.key]} placeholder={DEFAULT_SHIPPING[section.key]}
              onChange={(value) => change({ [section.key]: value })} />
          ))}
        </div>
        <h2>Passaggi del reso</h2>
        <p className={styles.help}>Se ne scrivi almeno uno, compaiono solo quelli scritti.</p>
        <div className={styles.fields}>
          {[0, 1, 2, 3, 4, 5].map((index) => (
            <Field key={index} label={`Passaggio ${index + 1}`} rows={2} maxLength={300} disabled={disabled}
              value={data.return_steps[index] ?? ''} placeholder={DEFAULT_SHIPPING.return_steps[index]}
              onChange={(step) => {
                const next = Array.from(
                  { length: Math.max(data.return_steps.length, index + 1) },
                  (_, i) => data.return_steps[i] ?? '',
                );
                next[index] = step;
                change({ return_steps: next });
              }} />
          ))}
        </div>
        <Status error={error} notice={notice} />
        <SaveButton canWrite={canWrite} pending={pending} label="Salva spedizioni e resi" />
      </form>
    </div>
  );
}

export function TermsEditor({ canWrite }: { canWrite: boolean }) {
  const { data, error, notice, pending, change, save, reload } =
    useRecord<TermsData>(adminSiteContentApi.terms);
  if (!data) return <LoadState error={error} onRetry={reload} />;
  const disabled = !canWrite || pending;

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!data) return;
    void save(() => adminSiteContentApi.saveTerms(data));
  }

  return (
    <div className={styles.editor}>
      <p className={styles.help}>
        Se il campo è vuoto il sito mostra il testo predefinito, che è una bozza: fallo controllare da
        un legale. Una riga vuota inizia un paragrafo; una riga che comincia con ## è un titolo. I dati
        dell&apos;azienda (scheda Impostazioni) compaiono automaticamente in cima.
      </p>
      <form className={styles.card} onSubmit={submit}>
        <h2>Condizioni di vendita</h2>
        {canWrite && !data.body && (
          <Button type="button" variant="secondary" disabled={pending}
            onClick={() => change({ body: DEFAULT_TERMS })}>
            Parti dal testo predefinito
          </Button>
        )}
        <div className={styles.fields}>
          <Field label="Testo" rows={22} maxLength={30000} disabled={disabled} value={data.body}
            placeholder={DEFAULT_TERMS} onChange={(body) => change({ body })} />
        </div>
        <Status error={error} notice={notice} />
        <SaveButton canWrite={canWrite} pending={pending} label="Salva condizioni di vendita" />
      </form>
    </div>
  );
}
