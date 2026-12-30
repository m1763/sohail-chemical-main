"use client";

import { createContext, useContext, type ReactNode } from "react";
import {
  DEFAULT_SITE_SETTINGS,
  type ResolvedSiteSettings,
} from "@/lib/site-settings-shared";

const SiteSettingsContext = createContext<ResolvedSiteSettings>(
  DEFAULT_SITE_SETTINGS,
);

export function SiteSettingsProvider({
  initialSettings,
  children,
}: {
  initialSettings: ResolvedSiteSettings;
  children: ReactNode;
}) {
  return (
    <SiteSettingsContext.Provider value={initialSettings}>
      {children}
    </SiteSettingsContext.Provider>
  );
}

export function useSiteSettings(): ResolvedSiteSettings {
  return useContext(SiteSettingsContext);
}
