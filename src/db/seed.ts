import { db } from "./index";
import {
  designTokens,
  platformRules,
  navigationMenus,
  categoriesSchema,
  featureFlags,
  cryptoNetworks,
  puckPages,
} from "./schema";
import {
  DEFAULT_DESIGN_TOKENS,
  DEFAULT_PLATFORM_RULES,
  DEFAULT_NAVIGATION_MENUS,
  DEFAULT_PUCK_HOME_DATA,
} from "@/modules/config-engine/defaults";

async function seed() {
  if (!db) {
    console.error("DATABASE_URL is not set.");
    process.exit(1);
  }

  console.log("Seeding Sociner database...");

  // 1. Design Tokens
  await db
    .insert(designTokens)
    .values({
      name: DEFAULT_DESIGN_TOKENS.name,
      isActive: true,
      colorPalette: DEFAULT_DESIGN_TOKENS.colorPalette,
      typography: DEFAULT_DESIGN_TOKENS.typography,
      borderRadius: DEFAULT_DESIGN_TOKENS.borderRadius,
      cardStyle: DEFAULT_DESIGN_TOKENS.cardStyle,
      gridDensity: DEFAULT_DESIGN_TOKENS.gridDensity,
      themePreset: DEFAULT_DESIGN_TOKENS.themePreset,
      customCss: "",
    })
    .onConflictDoNothing();

  // 2. Platform Rules
  await db
    .insert(platformRules)
    .values({
      singletonKey: "DEFAULT",
      tieredCommissions: DEFAULT_PLATFORM_RULES.tieredCommissions,
      splitPoolDefaults: DEFAULT_PLATFORM_RULES.splitPoolDefaults,
      autoEscrowTimeoutHours: DEFAULT_PLATFORM_RULES.autoEscrowTimeoutHours,
      watermarkConfig: DEFAULT_PLATFORM_RULES.watermarkConfig,
      rateLimits: DEFAULT_PLATFORM_RULES.rateLimits,
      maintenanceMode: false,
      maintenanceMessage: DEFAULT_PLATFORM_RULES.maintenanceMessage,
    })
    .onConflictDoNothing();

  // 3. Navigation Menus
  for (const menu of DEFAULT_NAVIGATION_MENUS) {
    await db
      .insert(navigationMenus)
      .values({
        location: menu.location,
        isActive: menu.isActive,
        items: menu.items,
      })
      .onConflictDoNothing();
  }

  // 4. Base Categories
  const baseCategories = [
    {
      slug: "brand-identity",
      name: "Brand Identity & Logo",
      description: "Logos, brand guidelines, and visual systems for Web3 & startups.",
      iconName: "Palette",
      minPrizeUsd: "150.00",
      allowedExtensions: [".svg", ".ai", ".fig", ".png", ".zip"],
      briefJsonSchema: {},
      sortOrder: 1,
    },
    {
      slug: "ui-ux-web3",
      name: "UI/UX & DeFi App",
      description: "Figma design systems, dashboards, and mobile crypto wallets.",
      iconName: "Layers",
      minPrizeUsd: "300.00",
      allowedExtensions: [".fig", ".png", ".zip"],
      briefJsonSchema: {},
      sortOrder: 2,
    },
    {
      slug: "mascot-3d",
      name: "Mascot & 3D Stickers",
      description: "Custom mascots, Telegram sticker packs, and 3D illustrations.",
      iconName: "Sparkles",
      minPrizeUsd: "100.00",
      allowedExtensions: [".png", ".psd", ".ai", ".zip"],
      briefJsonSchema: {},
      sortOrder: 3,
    },
  ];
  for (const cat of baseCategories) {
    await db.insert(categoriesSchema).values(cat).onConflictDoNothing();
  }

  // 5. Feature Flags
  const flags = [
    { key: "social_polls", description: "Shareable finalist voting polls", status: "PUBLIC" as const },
    { key: "l2_escrow", description: "On-chain L2 smart contract escrow", status: "PUBLIC" as const },
    { key: "ready_made_store", description: "Zero-waste asset store", status: "PUBLIC" as const },
  ];
  for (const f of flags) {
    await db.insert(featureFlags).values(f).onConflictDoNothing();
  }

  // 6. Crypto Networks
  await db
    .insert(cryptoNetworks)
    .values({
      chainId: 8453,
      name: "Base Mainnet",
      tokenSymbol: "USDC",
      tokenAddress: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913",
      escrowContractAddress: "0x0000000000000000000000000000000000000000",
      treasuryWallet: "0x0000000000000000000000000000000000000000",
      rpcUrl: "https://mainnet.base.org",
      explorerUrl: "https://basescan.org",
      isActive: true,
    })
    .onConflictDoNothing();

  // 7. Puck Pages (Home + header/footer links so nothing 404s)
  const pages = [
    { slug: "/", title: "Sociner — Crypto-Powered Design Contests", layoutData: DEFAULT_PUCK_HOME_DATA },
    { slug: "/p/contests", title: "Active Contests", layoutData: DEFAULT_PUCK_HOME_DATA },
    { slug: "/p/feed", title: "Social Feed", layoutData: DEFAULT_PUCK_HOME_DATA },
    { slug: "/p/escrow", title: "Crypto Escrow", layoutData: DEFAULT_PUCK_HOME_DATA },
    { slug: "/p/terms", title: "Terms of Service", layoutData: DEFAULT_PUCK_HOME_DATA },
    { slug: "/p/privacy", title: "Privacy Policy", layoutData: DEFAULT_PUCK_HOME_DATA },
  ];
  for (const p of pages) {
    await db
      .insert(puckPages)
      .values({
        slug: p.slug,
        title: p.title,
        layoutData: p.layoutData,
        isPublished: true,
        publishedAt: new Date(),
        seoMeta: { title: p.title },
      })
      .onConflictDoNothing();
  }

  console.log("Seed completed successfully!");
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
