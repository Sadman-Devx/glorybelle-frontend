/* Server-side fetching of the admin-editable texts (refreshed about once a minute). */
import {
  BLANK_SHIPPING,
  withAboutDefaults,
  withAtelierDefaults,
  withHomeCraftDefaults,
  withSettingsDefaults,
  type ShippingData,
  type TermsData,
} from './siteContent';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

async function getContent<T>(path: string): Promise<T | null> {
  try {
    const res = await fetch(`${API_BASE}/api/site-content/${path}`, {
      headers: { Accept: 'application/json', 'Accept-Language': 'it' },
      next: { revalidate: 60 },
    });
    return res.ok ? ((await res.json()) as T) : null;
  } catch {
    return null;
  }
}

export async function fetchSiteSettings() {
  return withSettingsDefaults(await getContent('settings/'));
}

export async function fetchAbout() {
  return withAboutDefaults(await getContent('about/'));
}

export async function fetchHomeCraft() {
  return withHomeCraftDefaults(await getContent('home-craft/'));
}

export async function fetchAtelier() {
  return withAtelierDefaults(await getContent('atelier/'));
}

export async function fetchShipping(): Promise<ShippingData> {
  return { ...BLANK_SHIPPING, ...(await getContent<ShippingData>('shipping/')) };
}

export async function fetchTerms(): Promise<TermsData> {
  return { body: '', updated_at: null, ...(await getContent<TermsData>('terms/')) };
}
