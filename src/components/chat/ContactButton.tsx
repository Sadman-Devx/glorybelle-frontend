'use client';

import Link from 'next/link';
import { useSiteSettings } from '@/contexts/SiteSettingsContext';
import { whatsappHref } from '@/lib/siteContent';
import styles from './ContactButton.module.css';

/** Floating help button: WhatsApp when a number is set in the admin panel, else /contact. */
export default function ContactButton() {
  const href = whatsappHref(useSiteSettings().whatsapp_number);
  const content = (
    <>
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
      </svg>
      <span className={styles.label}>{href ? 'WhatsApp' : 'Contattaci'}</span>
    </>
  );
  return href ? (
    <a href={href} className={styles.trigger} target="_blank" rel="noopener noreferrer"
      aria-label="Scrivici su WhatsApp (si apre in una nuova scheda)">
      {content}
    </a>
  ) : (
    <Link href="/contact" className={styles.trigger} aria-label="Contattaci">{content}</Link>
  );
}
