/* =============================================================================
   Media CDN helpers.

   Admin uploads are stored as ready-made, resized WebP renditions (400 / 800 /
   1600 px) behind a CDN. Re-processing them through the Next image optimizer
   would only add a second transformation (and a Vercel usage cost) on top of an
   image that is already the right size, so those URLs are served directly.

   NEXT_PUBLIC_MEDIA_BASE_URL must equal the backend's ADMIN_MEDIA_PUBLIC_BASE_URL.
   ============================================================================= */

const MEDIA_BASE = (process.env.NEXT_PUBLIC_MEDIA_BASE_URL || '').replace(/\/+$/, '');

/** True only for URLs that live under the configured media CDN origin/path. */
export function isCdnMedia(src: string | null | undefined): boolean {
  return Boolean(MEDIA_BASE && src && src.startsWith(`${MEDIA_BASE}/`));
}
