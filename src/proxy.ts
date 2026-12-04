import { randomBytes } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';

function originOf(value: string | undefined): string | null {
  try {
    const url = new URL(value ?? '');
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.origin : null;
  } catch {
    return null;
  }
}

/**
 * Admin images are uploaded by the browser straight to the media storage, so the
 * admin CSP must allow exactly that origin (and show images served from it).
 */
function adminMediaSources(): { upload: string; images: string } {
  // In development the Django server also stores the uploads.
  const devApi = process.env.NODE_ENV === 'production'
    ? null
    : originOf(process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000');
  const join = (...origins: (string | null)[]) =>
    [...new Set(origins.filter(Boolean))].map((origin) => ` ${origin}`).join('');
  return {
    upload: join(originOf(process.env.ADMIN_MEDIA_UPLOAD_ORIGIN), devApi),
    images: join(originOf(process.env.NEXT_PUBLIC_MEDIA_BASE_URL), devApi),
  };
}

/**
 * GLORYBELLE — proxy.ts (Next 16 name for the former middleware.ts)
 * P1 fix #23 — handle route renames /shop → /prodotti (and /shop/{slug} → /prodotti/{slug}).
 * Permanent 308 redirect so existing bookmarks / SEO links keep working.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // /shop → /prodotti
  // /shop/{slug} → /prodotti/{slug}
  if (pathname === '/shop' || pathname.startsWith('/shop/')) {
    const newPath = pathname.replace(/^\/shop/, '/prodotti');
    const url = request.nextUrl.clone();
    url.pathname = newPath;
    return NextResponse.redirect(url, 308);  // 308 = permanent, preserve method
  }

  // /conferma → /checkout/conferma
  if (pathname === '/conferma' || pathname.startsWith('/conferma/')) {
    const newPath = pathname.replace(/^\/conferma/, '/checkout/conferma');
    const url = request.nextUrl.clone();
    url.pathname = newPath;
    return NextResponse.redirect(url, 308);
  }

  if (pathname === '/admin' || pathname.startsWith('/admin/')) {
    const nonce = randomBytes(16).toString('base64');
    const media = adminMediaSources();
    const contentSecurityPolicy = [
      "default-src 'self'",
      `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'`,
      "style-src 'self' 'unsafe-inline'",
      `img-src 'self' data: blob: https:${media.images}`,
      "font-src 'self' data:",
      `connect-src 'self'${media.upload}`,
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self'",
      "frame-ancestors 'none'",
    ].join('; ');
    const requestHeaders = new Headers(request.headers);
    requestHeaders.set('Content-Security-Policy', contentSecurityPolicy);
    requestHeaders.set('x-nonce', nonce);

    const response = NextResponse.next({ request: { headers: requestHeaders } });
    response.headers.set('Content-Security-Policy', contentSecurityPolicy);
    response.headers.set('X-Content-Type-Options', 'nosniff');
    response.headers.set('X-Frame-Options', 'DENY');
    response.headers.set('Referrer-Policy', 'same-origin');
    response.headers.set('X-Robots-Tag', 'noindex');
    response.headers.set('Cache-Control', 'no-store');
    return response;
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/shop/:path*', '/conferma/:path*', '/admin', '/admin/:path*'],
};
