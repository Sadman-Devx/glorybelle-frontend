import type { Metadata } from 'next';
import Script from 'next/script';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { CartProvider } from '@/contexts/CartContext';
import { AuthProvider } from '@/contexts/AuthContext';
import { WishlistProvider } from '@/lib/hooks/useWishlist';
import CartDrawer from '@/components/cart/CartDrawer';
import Toast from '@/components/ui/Toast';
import ContactButton from '@/components/chat/ContactButton';
import { SiteSettingsProvider } from '@/contexts/SiteSettingsContext';
import { fetchSiteSettings } from '@/lib/siteContentServer';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://glorybelle.it';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'GLORYBELLE | Gioielleria Artigianale Italiana',
    template: '%s | GLORYBELLE',
  },
  description: 'Gioielli artigianali italiani in oro 18K e argento 925. Anelli, collane, orecchini e bracciali realizzati a mano con pietre preziose.',
  keywords: ['gioielli italiani', 'oro 18K', 'argento 925', 'anelli', 'collane', 'orecchini', 'bracciali', 'artigianato'],
  authors: [{ name: 'GLORYBELLE' }],
  creator: 'GLORYBELLE',
  openGraph: {
    type: 'website',
    locale: 'it_IT',
    images: [{ url: '/brand/share.png', width: 1200, height: 630, alt: 'Glorybelle' }],
    siteName: 'GLORYBELLE',
    title: 'GLORYBELLE | Gioielleria Artigianale Italiana',
    description: 'Gioielli artigianali italiani in oro 18K e argento 925. Ogni pezzo è realizzato a mano con pietre tracciabili.',
  },
  twitter: {
    card: 'summary_large_image',
    images: ['/brand/share.png'],
    title: 'GLORYBELLE | Gioielleria Artigianale Italiana',
    description: 'Gioielli artigianali italiani in oro 18K e argento 925.',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },
};

export const viewport = {
  themeColor: '#132F26',
  width: 'device-width',
  initialScale: 1,
};

export default async function ShopLayout({ children }: { children: React.ReactNode }) {
  const settings = await fetchSiteSettings();

  return (
    <SiteSettingsProvider value={settings}>
      <AuthProvider>
        <CartProvider>
          <WishlistProvider>
            <Header />
            <main>{children}</main>
            <Footer />
            <CartDrawer />
            <Toast />
            <ContactButton />
          </WishlistProvider>
        </CartProvider>

        {process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN && (
          <Script
            src="https://plausible.io/js/script.js"
            data-domain={process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN}
            strategy="afterInteractive"
          />
        )}
      </AuthProvider>
    </SiteSettingsProvider>
  );
}
