import { unstable_cache } from "next/cache";
import { prisma } from "@/lib/prisma";
import { CACHE_TAGS } from "@/lib/cache";
import {
  DEFAULT_SITE_SETTINGS,
  resolveSiteSettings,
  type ResolvedSiteSettings,
} from "@/lib/site-settings-shared";

const fetchSiteSettingsCached = unstable_cache(
  async (): Promise<ResolvedSiteSettings> => {
    try {
      const rows = await prisma.siteSettings.findMany();
      if (rows.length === 0) return DEFAULT_SITE_SETTINGS;
      const map: Record<string, string> = {};
      for (const r of rows) {
        map[r.key] = r.value;
      }
      return resolveSiteSettings(map);
    } catch (e) {
      console.warn(
        "[settings] database unavailable, using defaults:",
        e instanceof Error ? e.message : e,
      );
      return DEFAULT_SITE_SETTINGS;
    }
  },
  ["site:settings"],
  { revalidate: false, tags: [CACHE_TAGS.settings] },
);

export async function getSiteSettings(): Promise<ResolvedSiteSettings> {
  return fetchSiteSettingsCached();
}
