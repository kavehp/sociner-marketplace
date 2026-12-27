import { unstable_cache, revalidateTag } from "next/cache";
import { eq, asc } from "drizzle-orm";
import { db } from "@/db";
import {
  designTokens,
  navigationMenus,
  platformRules,
  categoriesSchema,
  cryptoNetworks,
  featureFlags,
  puckPages,
} from "@/db/schema";
import {
  DEFAULT_DESIGN_TOKENS,
  DEFAULT_NAVIGATION_MENUS,
  DEFAULT_PLATFORM_RULES,
  DEFAULT_PUCK_HOME_DATA,
  type DesignTokensConfig,
} from "./defaults";

export const CACHE_TAGS = {
  PLATFORM_CONFIG: "platform-config",
  DESIGN_TOKENS: "config:design-tokens",
  NAVIGATION: "config:navigation",
  PLATFORM_RULES: "config:platform-rules",
  CATEGORIES: "config:categories",
  CRYPTO_NETWORKS: "config:crypto-networks",
  FEATURE_FLAGS: "config:feature-flags",
  RBAC: "config:rbac",
  puckPage: (slug: string) => `puck:page:${slug}`,
} as const;

export function revalidatePlatformConfig(tags: string[] = [CACHE_TAGS.PLATFORM_CONFIG]) {
  for (const tag of tags) {
    revalidateTag(tag, "max");
  }
}

export const getActiveDesignTokens = unstable_cache(
  async (): Promise<DesignTokensConfig> => {
    if (!db) return DEFAULT_DESIGN_TOKENS;
    try {
      const [active] = await db
        .select()
        .from(designTokens)
        .where(eq(designTokens.isActive, true))
        .limit(1);
      return active ?? DEFAULT_DESIGN_TOKENS;
    } catch {
      return DEFAULT_DESIGN_TOKENS;
    }
  },
  ["active-design-tokens-v1"],
  { tags: [CACHE_TAGS.PLATFORM_CONFIG, CACHE_TAGS.DESIGN_TOKENS], revalidate: 3600 }
);

export const getAllDesignTokenPresets = unstable_cache(
  async () => {
    if (!db) return [DEFAULT_DESIGN_TOKENS];
    try {
      const rows = await db.select().from(designTokens);
      return rows.length > 0 ? rows : [DEFAULT_DESIGN_TOKENS];
    } catch {
      return [DEFAULT_DESIGN_TOKENS];
    }
  },
  ["all-design-token-presets-v1"],
  { tags: [CACHE_TAGS.PLATFORM_CONFIG, CACHE_TAGS.DESIGN_TOKENS], revalidate: 3600 }
);

export const getNavigationMenus = unstable_cache(
  async () => {
    if (!db) return DEFAULT_NAVIGATION_MENUS;
    try {
      const rows = await db.select().from(navigationMenus);
      return rows.length > 0 ? rows : DEFAULT_NAVIGATION_MENUS;
    } catch {
      return DEFAULT_NAVIGATION_MENUS;
    }
  },
  ["navigation-menus-v1"],
  { tags: [CACHE_TAGS.PLATFORM_CONFIG, CACHE_TAGS.NAVIGATION], revalidate: 3600 }
);

export const getPlatformRules = unstable_cache(
  async () => {
    if (!db) return DEFAULT_PLATFORM_RULES;
    try {
      const [row] = await db.select().from(platformRules).limit(1);
      return row ?? DEFAULT_PLATFORM_RULES;
    } catch {
      return DEFAULT_PLATFORM_RULES;
    }
  },
  ["platform-rules-v1"],
  { tags: [CACHE_TAGS.PLATFORM_CONFIG, CACHE_TAGS.PLATFORM_RULES], revalidate: 3600 }
);

export const getCategoriesSchema = unstable_cache(
  async () => {
    if (!db) return [];
    try {
      return await db
        .select()
        .from(categoriesSchema)
        .orderBy(asc(categoriesSchema.sortOrder));
    } catch {
      return [];
    }
  },
  ["categories-schema-v1"],
  { tags: [CACHE_TAGS.PLATFORM_CONFIG, CACHE_TAGS.CATEGORIES], revalidate: 3600 }
);

export const getCryptoNetworks = unstable_cache(
  async () => {
    if (!db) return [];
    try {
      return await db.select().from(cryptoNetworks);
    } catch {
      return [];
    }
  },
  ["crypto-networks-v1"],
  { tags: [CACHE_TAGS.PLATFORM_CONFIG, CACHE_TAGS.CRYPTO_NETWORKS], revalidate: 3600 }
);

export const getFeatureFlags = unstable_cache(
  async () => {
    if (!db) return [];
    try {
      return await db.select().from(featureFlags);
    } catch {
      return [];
    }
  },
  ["feature-flags-v1"],
  { tags: [CACHE_TAGS.PLATFORM_CONFIG, CACHE_TAGS.FEATURE_FLAGS], revalidate: 3600 }
);

export async function getPuckPageBySlug(slug: string) {
  const normalizedSlug = slug.startsWith("/") ? slug : `/${slug}`;
  return unstable_cache(
    async () => {
      if (!db) {
        if (normalizedSlug === "/") {
          return {
            slug: "/",
            title: "Sociner — Crypto-Powered Design Contests",
            layoutData: DEFAULT_PUCK_HOME_DATA,
            isPublished: true,
            seoMeta: {
              title: "Sociner — Crypto-Powered Design Contests",
              description: "Launch trustless design bounties powered by L2 crypto escrow.",
            },
          };
        }
        return null;
      }
      try {
        const [page] = await db
          .select()
          .from(puckPages)
          .where(eq(puckPages.slug, normalizedSlug))
          .limit(1);
        if (!page && normalizedSlug === "/") {
          return {
            slug: "/",
            title: "Sociner — Crypto-Powered Design Contests",
            layoutData: DEFAULT_PUCK_HOME_DATA,
            isPublished: true,
            seoMeta: {},
          };
        }
        return page ?? null;
      } catch {
        if (normalizedSlug === "/") {
          return {
            slug: "/",
            title: "Sociner — Crypto-Powered Design Contests",
            layoutData: DEFAULT_PUCK_HOME_DATA,
            isPublished: true,
            seoMeta: {},
          };
        }
        return null;
      }
    },
    [`puck-page-${normalizedSlug}`],
    {
      tags: [CACHE_TAGS.PLATFORM_CONFIG, CACHE_TAGS.puckPage(normalizedSlug)],
      revalidate: 3600,
    }
  )();
}

export async function getPlatformConfig() {
  const [tokens, menus, rules, categories, networks, flags] = await Promise.all([
    getActiveDesignTokens(),
    getNavigationMenus(),
    getPlatformRules(),
    getCategoriesSchema(),
    getCryptoNetworks(),
    getFeatureFlags(),
  ]);

  return { tokens, menus, rules, categories, networks, flags };
}
