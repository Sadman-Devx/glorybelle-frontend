import Link from 'next/link';
import styles from './page.module.css';

export default function ProductNotFound() {
  return (
    <div className={styles.page}>
      <div className="container" style={{ textAlign: 'center' }}>
        <h1 className="heading-section">Prodotto non trovato</h1>
        <p style={{ marginTop: '12px' }}>Questo gioiello non è più disponibile o l&apos;indirizzo è sbagliato.</p>
        <Link href="/prodotti" className="btn btn-primary" style={{ marginTop: '24px' }}>Torna allo Shop</Link>
      </div>
    </div>
  );
}
