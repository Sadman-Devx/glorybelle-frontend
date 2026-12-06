'use client';

import { useState, type FormEvent } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { ApiError, apiErrorMessage, withdrawal, type WithdrawalReceipt } from '@/lib/api';
import styles from './page.module.css';

export default function WithdrawalForm({
  initialOrder,
  contactEmail,
}: {
  initialOrder: string;
  contactEmail: string;
}) {
  const { user } = useAuth();
  // `null` = not typed yet: signed-in customers see what is already known.
  const [typed, setTyped] = useState({
    name: null as string | null, order_number: initialOrder, email: null as string | null,
    items: '', website: '',
  });
  const data = {
    ...typed,
    name: typed.name ?? [user?.first_name, user?.last_name].filter(Boolean).join(' '),
    email: typed.email ?? user?.email ?? '',
  };
  const [step, setStep] = useState<'edit' | 'confirm'>('edit');
  const [receipt, setReceipt] = useState<WithdrawalReceipt | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const set = (field: keyof typeof typed) => (event: { currentTarget: { value: string } }) => {
    const { value } = event.currentTarget;
    setTyped((current) => ({ ...current, [field]: value }));
  };

  function review(event: FormEvent) {
    event.preventDefault();
    if (!data.name.trim() || !data.order_number.trim()) {
      setError('Scrivi il tuo nome e il numero d’ordine.');
      return;
    }
    setError(null);
    setStep('confirm');
  }

  async function confirm() {
    setPending(true);
    setError(null);
    try {
      setReceipt(await withdrawal.send(data));
    } catch (e: unknown) {
      setError(
        e instanceof ApiError && e.status === 429
          ? `Troppi invii da questa connessione. Scrivi a ${contactEmail}.`
          : apiErrorMessage(e, `Invio non riuscito. Riprova o scrivi a ${contactEmail}.`),
      );
    } finally {
      setPending(false);
    }
  }

  if (receipt) {
    return (
      <div className={styles.box} role="status">
        <h2>Recesso inviato</h2>
        {receipt.reference && (
          <dl className={styles.summary}>
            <div><dt>Riferimento</dt><dd>{receipt.reference}</dd></div>
            <div>
              <dt>Data e ora</dt>
              <dd>{new Date(receipt.submitted_at ?? '').toLocaleString('it-IT', { timeZone: 'Europe/Rome' })}</dd>
            </div>
            <div><dt>Nome</dt><dd>{data.name}</dd></div>
            <div><dt>Dichiarazione</dt><dd className={styles.pre}>{receipt.message}</dd></div>
          </dl>
        )}
        <p>
          {receipt.receipt_sent === false
            ? `La dichiarazione è registrata, ma l’email di ricevuta non è partita. Salva o stampa questa pagina e, se vuoi, scrivi a ${contactEmail}.`
            : `Ti abbiamo inviato la ricevuta a ${data.email}.`}
        </p>
        <button type="button" className="btn btn-secondary" onClick={() => window.print()}>
          Stampa
        </button>
      </div>
    );
  }

  if (step === 'confirm') {
    return (
      <div className={styles.box}>
        <h2>Controlla e conferma</h2>
        <dl className={styles.summary}>
          <div><dt>Nome</dt><dd>{data.name}</dd></div>
          <div><dt>Numero ordine</dt><dd>{data.order_number}</dd></div>
          <div><dt>Email per la ricevuta</dt><dd>{data.email}</dd></div>
          <div><dt>Articoli</dt><dd className={styles.pre}>{data.items.trim() || 'Tutto l’ordine'}</dd></div>
        </dl>
        {error && <p className={styles.error} role="alert">{error}</p>}
        <div className={styles.actions}>
          <button type="button" className="btn btn-secondary" disabled={pending} onClick={() => setStep('edit')}>
            Modifica
          </button>
          <button type="button" className="btn btn-primary" disabled={pending} onClick={() => void confirm()}>
            {pending ? 'Invio…' : 'Conferma recesso'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <form className={styles.box} onSubmit={review}>
      <label className={styles.field}>
        <span>Nome e cognome</span>
        <input value={data.name} onChange={set('name')} maxLength={150} autoComplete="name" required />
      </label>
      <label className={styles.field}>
        <span>Numero d&apos;ordine</span>
        <input value={data.order_number} onChange={set('order_number')} maxLength={60} required />
        <small>Lo trovi nell&apos;email di conferma dell&apos;ordine.</small>
      </label>
      <label className={styles.field}>
        <span>Email per la ricevuta</span>
        <input type="email" value={data.email} onChange={set('email')} maxLength={254} autoComplete="email" required />
      </label>
      <label className={styles.field}>
        <span>Articoli (facoltativo)</span>
        <textarea rows={3} value={data.items} onChange={set('items')} maxLength={1000} />
        <small>Lascia vuoto per recedere dall&apos;intero ordine.</small>
      </label>
      {/* Honeypot: people never see it. */}
      <input className={styles.trap} tabIndex={-1} autoComplete="off" aria-hidden="true" name="website"
        value={data.website} onChange={set('website')} />
      {error && <p className={styles.error} role="alert">{error}</p>}
      <button type="submit" className="btn btn-primary">Continua</button>
    </form>
  );
}
