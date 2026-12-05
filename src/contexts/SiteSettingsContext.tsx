'use client';

import { createContext, useContext } from 'react';
import { DEFAULT_SETTINGS, type SiteSettingsData } from '@/lib/siteContent';

const SiteSettingsContext = createContext<SiteSettingsData>(DEFAULT_SETTINGS);

export function SiteSettingsProvider({
  value,
  children,
}: {
  value: SiteSettingsData;
  children: React.ReactNode;
}) {
  return <SiteSettingsContext.Provider value={value}>{children}</SiteSettingsContext.Provider>;
}

export const useSiteSettings = () => useContext(SiteSettingsContext);
