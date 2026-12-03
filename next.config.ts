import type { NextConfig } from 'next';

// Public CDN origin of the processed admin media (same value as the backend's
// ADMIN_MEDIA_PUBLIC_BASE_URL). Only this exact host/path is allowed — no wildcards.
type RemotePatterns = NonNullable<NonNullable<NextConfig['images']>['remotePatterns']>;

function mediaRemotePatterns(): RemotePatterns {
  const base = process.env.NEXT_PUBLIC_MEDIA_BASE_URL;
  if (!base) return [];
  try {
    const url = new URL(base);
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return [];
    return [
      {
        protocol: url.protocol === 'https:' ? 'https' : 'http',
        hostname: url.hostname,
        port: url.port,
        pathname: `${url.pathname.replace(/\/+$/, '')}/**`,
      },
    ];
  } catch {
    return [];
  }
}

const nextConfig: NextConfig = {
  async headers() {
    return [
      {
        // Baseline hardening for every page. (A full Content-Security-Policy for the
        // storefront needs an allow-list for Stripe, Plausible and the media CDN, so it
        // is added separately; /admin already gets its own strict CSP from proxy.ts.)
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
          // No includeSubDomains / preload on purpose: they are hard to undo.
          { key: 'Strict-Transport-Security', value: 'max-age=31536000' },
        ],
      },
      {
        source: '/admin/:path*',
        headers: [
          { key: 'X-Robots-Tag', value: 'noindex' },
          { key: 'Cache-Control', value: 'no-store' },
        ],
      },
    ];
  },
  images: {
    // Legacy (Cloudinary / local) images are optimized once and then reused for a
    // day, instead of being re-transformed every minute. New uploads get a new
    // URL, so a longer TTL never serves a replaced image.
    minimumCacheTTL: 60 * 60 * 24,
    remotePatterns: [
      ...mediaRemotePatterns(),
      // The local Django dev server — never an allowed image source in production.
      ...(process.env.NODE_ENV === 'production'
        ? []
        : [{ protocol: 'http' as const, hostname: 'localhost', port: '8000' }]),
      {
        protocol: 'https',
        hostname: 'res.cloudinary.com',
      },
    ],
    // P0 fix #7 — REMOVED `unoptimized: true`.
    // That flag was disabling ALL next/image optimization:
    //   - No responsive srcset generation
    //   - No WebP/AVIF conversion
    //   - No LQIP placeholder="blur" support
    //   - No lazy-loading optimization
    // Major performance regression for an image-heavy luxury site.
    // Now next/image will optimize on the fly through Vercel's image optimizer.
  },
};

export default nextConfig;
