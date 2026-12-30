import {
  pgTable,
  pgEnum,
  uuid,
  text,
  boolean,
  integer,
  numeric,
  timestamp,
  jsonb,
  uniqueIndex,
  index,
} from "drizzle-orm/pg-core";

// ============================================================================
// ENUMS
// ============================================================================

export const featureFlagStatusEnum = pgEnum("feature_flag_status", [
  "OFF",
  "ADMIN_ONLY",
  "BETA",
  "PUBLIC",
]);

export const navigationLocationEnum = pgEnum("navigation_location", [
  "HEADER",
  "FOOTER",
  "ANNOUNCEMENT_BAR",
]);

export const contestStatusEnum = pgEnum("contest_status", [
  "DRAFT",
  "PENDING_ESCROW",
  "ACTIVE",
  "JUDGING",
  "COMPLETED",
  "CANCELLED",
  "DISPUTED",
]);

export const submissionStatusEnum = pgEnum("submission_status", [
  "SUBMITTED",
  "SHORTLISTED",
  "WINNER",
  "RUNNER_UP",
  "ELIMINATED",
]);

export const escrowMethodEnum = pgEnum("escrow_method", [
  "L2_SMART_CONTRACT",
  "EXCHANGE_DEPOSIT",
]);

export const cryptoTxTypeEnum = pgEnum("crypto_tx_type", [
  "CONTEST_DEPOSIT",
  "PRIZE_PAYOUT",
  "PLATFORM_FEE",
  "REFUND",
]);

export const cryptoTxStatusEnum = pgEnum("crypto_tx_status", [
  "PENDING",
  "CONFIRMED",
  "FAILED",
]);

export const userRoleEnum = pgEnum("user_role", [
  "USER",
  "DESIGNER",
  "CLIENT",
  "MODERATOR",
  "ADMIN",
  "SUPER_ADMIN",
]);

// ============================================================================
// 1. GOD-MODE RUNTIME CONTROL & CONFIGURATION TABLES
// ============================================================================

export const designTokens = pgTable("design_tokens", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull().unique(), // e.g., "Sociner Dark Neon", "Minimal Light"
  isActive: boolean("is_active").default(false).notNull(),
  colorPalette: jsonb("color_palette")
    .$type<{
      primary: string;
      primaryForeground: string;
      secondary: string;
      background: string;
      foreground: string;
      card: string;
      cardForeground: string;
      border: string;
      accent: string;
      destructive: string;
    }>()
    .notNull(),
  typography: jsonb("typography")
    .$type<{
      fontSans: string;
      fontHeading: string;
      fontMono: string;
      baseSizePx: number;
      headingScale: number;
    }>()
    .notNull(),
  borderRadius: text("border_radius").default("0.75rem").notNull(),
  cardStyle: text("card_style").default("glass").notNull(), // "flat" | "bordered" | "elevated" | "glass"
  gridDensity: text("grid_density").default("comfortable").notNull(), // "compact" | "comfortable" | "spacious"
  themePreset: text("theme_preset").default("dark").notNull(), // "dark" | "light" | "system"
  customCss: text("custom_css").default("").notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const puckPages = pgTable(
  "puck_pages",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    slug: text("slug").notNull().unique(), // e.g., "/", "/about", "/contests/featured"
    title: text("title").notNull(),
    layoutData: jsonb("layout_data").$type<Record<string, unknown>>().notNull(),
    isPublished: boolean("is_published").default(false).notNull(),
    seoMeta: jsonb("seo_meta")
      .$type<{
        title?: string;
        description?: string;
        ogImage?: string;
        noIndex?: boolean;
      }>()
      .default({})
      .notNull(),
    publishedAt: timestamp("published_at"),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [index("puck_pages_slug_idx").on(table.slug)]
);

export const navigationMenus = pgTable("navigation_menus", {
  id: uuid("id").defaultRandom().primaryKey(),
  location: navigationLocationEnum("location").notNull().unique(),
  isActive: boolean("is_active").default(true).notNull(),
  items: jsonb("items")
    .$type<
      Array<{
        id: string;
        label: string;
        href: string;
        badge?: string;
        external?: boolean;
        children?: Array<{ label: string; href: string }>;
      }>
    >()
    .default([])
    .notNull(),
  announcementText: text("announcement_text"),
  announcementHref: text("announcement_href"),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const categoriesSchema = pgTable("categories_schema", {
  id: uuid("id").defaultRandom().primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  description: text("description").default("").notNull(),
  iconName: text("icon_name").default("Palette").notNull(), // Lucide icon name
  minPrizeUsd: numeric("min_prize_usd", { precision: 12, scale: 2 })
    .default("50.00")
    .notNull(),
  allowedExtensions: jsonb("allowed_extensions")
    .$type<string[]>()
    .default([".png", ".jpg", ".svg", ".fig", ".ai", ".psd", ".zip"])
    .notNull(),
  briefJsonSchema: jsonb("brief_json_schema")
    .$type<Record<string, unknown>>()
    .default({})
    .notNull(), // JSON Schema for dynamic contest brief fields
  isActive: boolean("is_active").default(true).notNull(),
  sortOrder: integer("sort_order").default(0).notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const platformRules = pgTable("platform_rules", {
  id: uuid("id").defaultRandom().primaryKey(),
  singletonKey: text("singleton_key").default("DEFAULT").notNull().unique(),
  tieredCommissions: jsonb("tiered_commissions")
    .$type<
      Array<{
        minPrizeUsd: number;
        maxPrizeUsd: number | null;
        feePercent: number;
      }>
    >()
    .default([
      { minPrizeUsd: 0, maxPrizeUsd: 500, feePercent: 12 },
      { minPrizeUsd: 500, maxPrizeUsd: 2500, feePercent: 10 },
      { minPrizeUsd: 2500, maxPrizeUsd: null, feePercent: 8 },
    ])
    .notNull(),
  splitPoolDefaults: jsonb("split_pool_defaults")
    .$type<{
      firstPlacePercent: number;
      secondPlacePercent: number;
      thirdPlacePercent: number;
    }>()
    .default({
      firstPlacePercent: 70,
      secondPlacePercent: 20,
      thirdPlacePercent: 10,
    })
    .notNull(),
  autoEscrowTimeoutHours: integer("auto_escrow_timeout_hours")
    .default(168)
    .notNull(), // 7 days
  watermarkConfig: jsonb("watermark_config")
    .$type<{
      enabled: boolean;
      text: string;
      opacity: number;
      tile: boolean;
    }>()
    .default({
      enabled: true,
      text: "SOCINER.COM PREVIEW",
      opacity: 0.35,
      tile: true,
    })
    .notNull(),
  rateLimits: jsonb("rate_limits")
    .$type<{
      submissionsPerContestPerUser: number;
      postsPerHour: number;
      apiRequestsPerMinute: number;
    }>()
    .default({
      submissionsPerContestPerUser: 5,
      postsPerHour: 20,
      apiRequestsPerMinute: 120,
    })
    .notNull(),
  maintenanceMode: boolean("maintenance_mode").default(false).notNull(),
  maintenanceMessage: text("maintenance_message")
    .default("Sociner is undergoing scheduled upgrades. Back shortly.")
    .notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const cryptoNetworks = pgTable("crypto_networks", {
  id: uuid("id").defaultRandom().primaryKey(),
  chainId: integer("chain_id").notNull().unique(), // e.g., 8453 (Base), 42161 (Arbitrum), 137 (Polygon)
  name: text("name").notNull(),
  tokenSymbol: text("token_symbol").notNull(), // e.g., "USDC", "ETH"
  tokenAddress: text("token_address").notNull(),
  escrowContractAddress: text("escrow_contract_address").notNull(),
  treasuryWallet: text("treasury_wallet").notNull(),
  rpcUrl: text("rpc_url").notNull(),
  explorerUrl: text("explorer_url").notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const featureFlags = pgTable("feature_flags", {
  id: uuid("id").defaultRandom().primaryKey(),
  key: text("key").notNull().unique(), // e.g., "social_polls", "l2_escrow", "ai_brief_helper"
  description: text("description").default("").notNull(),
  status: featureFlagStatusEnum("status").default("OFF").notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// ============================================================================
// 2. ADMIN CONTROL, RBAC, SECURITY & EVENT BUS TABLES
// ============================================================================

export const rolesPermissions = pgTable("roles_permissions", {
  id: uuid("id").defaultRandom().primaryKey(),
  role: userRoleEnum("role").notNull().unique(),
  permissions: jsonb("permissions").$type<string[]>().default([]).notNull(), // e.g., ["config:write", "users:impersonate", "escrow:resolve"]
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const webhookSubscriptions = pgTable("webhook_subscriptions", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(), // e.g., "Telegram Ops Alerts"
  provider: text("provider").default("TELEGRAM").notNull(), // "TELEGRAM" | "DISCORD" | "CUSTOM_WEBHOOK"
  targetUrlOrChatId: text("target_url_or_chat_id").notNull(),
  events: jsonb("events").$type<string[]>().default([]).notNull(), // e.g., ["contest.funded", "escrow.dispute", "config.updated"]
  secret: text("secret"),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const auditLogs = pgTable(
  "audit_logs",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    actorId: uuid("actor_id"), // Nullable for system-automated actions
    impersonatedUserId: uuid("impersonated_user_id"),
    action: text("action").notNull(), // e.g., "UPDATE_DESIGN_TOKENS", "BLACKLIST_WALLET"
    targetTable: text("target_table").notNull(),
    targetId: text("target_id"),
    beforeState: jsonb("before_state").$type<Record<string, unknown>>(),
    afterState: jsonb("after_state").$type<Record<string, unknown>>(),
    ipAddress: text("ip_address"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    index("audit_logs_actor_idx").on(table.actorId),
    index("audit_logs_created_at_idx").on(table.createdAt),
  ]
);

export const walletBlacklist = pgTable(
  "wallet_blacklist",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    walletAddress: text("wallet_address").notNull().unique(),
    reason: text("reason").notNull(),
    addedBy: uuid("added_by").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [uniqueIndex("wallet_blacklist_addr_idx").on(table.walletAddress)]
);

// ============================================================================
// 3. CORE DOMAIN TABLES
// ============================================================================

export const users = pgTable(
  "users",
  {
    id: uuid("id").primaryKey(), // Mirrors Supabase auth.users.id
    username: text("username").notNull().unique(),
    displayName: text("display_name").notNull(),
    email: text("email").notNull().unique(),
    avatarUrl: text("avatar_url"),
    bio: text("bio").default("").notNull(),
    role: userRoleEnum("role").default("USER").notNull(),
    primaryWalletAddress: text("primary_wallet_address"),
    isVerified: boolean("is_verified").default(false).notNull(),
    isBanned: boolean("is_banned").default(false).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("users_username_idx").on(table.username),
    index("users_wallet_idx").on(table.primaryWalletAddress),
  ]
);

export const contests = pgTable(
  "contests",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    clientId: uuid("client_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    categoryId: uuid("category_id")
      .notNull()
      .references(() => categoriesSchema.id),
    title: text("title").notNull(),
    slug: text("slug").notNull().unique(),
    briefData: jsonb("brief_data").$type<Record<string, unknown>>().notNull(),
    prizePoolAmount: numeric("prize_pool_amount", {
      precision: 18,
      scale: 6,
    }).notNull(),
    tokenSymbol: text("token_symbol").default("USDT").notNull(),
    chainId: integer("chain_id").notNull(),
    escrowMethod: escrowMethodEnum("escrow_method").notNull(),
    escrowContractAddress: text("escrow_contract_address"),
    onChainContestId: text("on_chain_contest_id"),
    splitPoolConfig: jsonb("split_pool_config")
      .$type<{
        firstPlacePercent: number;
        secondPlacePercent: number;
        thirdPlacePercent: number;
      }>()
      .notNull(),
    status: contestStatusEnum("status").default("DRAFT").notNull(),
    isBlind: boolean("is_blind").default(false).notNull(),
    startsAt: timestamp("starts_at").defaultNow().notNull(),
    endsAt: timestamp("ends_at").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [
    index("contests_status_idx").on(table.status),
    index("contests_client_idx").on(table.clientId),
  ]
);

export const submissions = pgTable(
  "submissions",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    contestId: uuid("contest_id")
      .notNull()
      .references(() => contests.id, { onDelete: "cascade" }),
    designerId: uuid("designer_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    description: text("description").default("").notNull(),
    publicPreviewKey: text("public_preview_key").notNull(), // R2 public watermarked image
    privateSourceKey: text("private_source_key").notNull(), // R2 private raw source file
    fileExtension: text("file_extension").notNull(),
    status: submissionStatusEnum("status").default("SUBMITTED").notNull(),
    rank: integer("rank"), // 1, 2, 3 for winners
    likesCount: integer("likes_count").default(0).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    index("submissions_contest_idx").on(table.contestId),
    index("submissions_designer_idx").on(table.designerId),
  ]
);

export const socialPosts = pgTable(
  "social_posts",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    authorId: uuid("author_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    contestId: uuid("contest_id").references(() => contests.id, {
      onDelete: "set null",
    }),
    content: text("content").notNull(),
    mediaUrls: jsonb("media_urls").$type<string[]>().default([]).notNull(),
    likesCount: integer("likes_count").default(0).notNull(),
    commentsCount: integer("comments_count").default(0).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [index("social_posts_author_idx").on(table.authorId)]
);

export const polls = pgTable("polls", {
  id: uuid("id").defaultRandom().primaryKey(),
  slug: text("slug").notNull().unique(),
  postId: uuid("post_id")
    .notNull()
    .references(() => socialPosts.id, { onDelete: "cascade" }),
  question: text("question").notNull(),
  options: jsonb("options")
    .$type<Array<{ id: string; label: string; votes: number }>>()
    .notNull(),
  endsAt: timestamp("ends_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const cryptoTransactions = pgTable(
  "crypto_transactions",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    contestId: uuid("contest_id").references(() => contests.id, {
      onDelete: "set null",
    }),
    userId: uuid("user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    txType: cryptoTxTypeEnum("tx_type").notNull(),
    escrowMethod: escrowMethodEnum("escrow_method").notNull(),
    chainId: integer("chain_id").notNull(),
    tokenSymbol: text("token_symbol").notNull(),
    amount: numeric("amount", { precision: 18, scale: 6 }).notNull(),
    fromAddress: text("from_address"),
    toAddress: text("to_address"),
    blockNumber: integer("block_number"),
    confirmations: integer("confirmations").default(0).notNull(),
    txHash: text("tx_hash").unique(),
    externalReferenceId: text("external_reference_id"), // For Exchange Deposit Webhooks
    status: cryptoTxStatusEnum("status").default("PENDING").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    index("crypto_tx_contest_idx").on(table.contestId),
    index("crypto_tx_hash_idx").on(table.txHash),
  ]
);
