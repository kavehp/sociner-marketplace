"use server";

import { cookies } from "next/headers";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import {
  designTokens,
  navigationMenus,
  puckPages,
  categoriesSchema,
  platformRules,
  cryptoNetworks,
  featureFlags,
  rolesPermissions,
  webhookSubscriptions,
  walletBlacklist,
  users,
  contests,
  submissions,
} from "@/db/schema";
import {
  CACHE_TAGS,
  revalidatePlatformConfig,
} from "@/modules/config-engine/loader";
import {
  requirePermission,
  IMPERSONATE_COOKIE_ID,
  IMPERSONATE_COOKIE_NAME,
} from "./auth";
import { writeAuditLog, dispatchWebhookEvent } from "./audit";

// ============================================================================
// 1. APPEARANCE ACTIONS (/admin/appearance)
// ============================================================================

export async function saveDesignTokensAction(input: {
  name: string;
  colorPalette: Record<string, string>;
  typography: {
    fontSans: string;
    fontHeading: string;
    fontMono: string;
    baseSizePx: number;
    headingScale: number;
  };
  borderRadius: string;
  cardStyle: string;
  gridDensity: string;
  themePreset: string;
  customCss: string;
  activate?: boolean;
}) {
  const session = await requirePermission("appearance:write");
  if (!db) return { ok: false, error: "DATABASE_URL not configured" };

  if (input.activate) {
    await db.update(designTokens).set({ isActive: false });
  }

  const [existing] = await db
    .select()
    .from(designTokens)
    .where(eq(designTokens.name, input.name))
    .limit(1);

  if (existing) {
    await db
      .update(designTokens)
      .set({
        colorPalette: input.colorPalette as typeof existing.colorPalette,
        typography: input.typography,
        borderRadius: input.borderRadius,
        cardStyle: input.cardStyle,
        gridDensity: input.gridDensity,
        themePreset: input.themePreset,
        customCss: input.customCss,
        isActive: input.activate ?? existing.isActive,
        updatedAt: new Date(),
      })
      .where(eq(designTokens.id, existing.id));
  } else {
    await db.insert(designTokens).values({
      name: input.name,
      colorPalette: input.colorPalette as typeof designTokens.$inferInsert.colorPalette,
      typography: input.typography,
      borderRadius: input.borderRadius,
      cardStyle: input.cardStyle,
      gridDensity: input.gridDensity,
      themePreset: input.themePreset,
      customCss: input.customCss,
      isActive: input.activate ?? true,
    });
  }

  await writeAuditLog({
    actorId: session.userId,
    impersonatedUserId: session.impersonatedUserId,
    action: "SAVE_DESIGN_TOKENS",
    targetTable: "design_tokens",
    targetId: input.name,
    beforeState: existing ? { name: existing.name, isActive: existing.isActive } : null,
    afterState: { name: input.name, isActive: input.activate ?? true },
    ipAddress: session.ipAddress,
  });

  revalidatePlatformConfig([CACHE_TAGS.PLATFORM_CONFIG, CACHE_TAGS.DESIGN_TOKENS]);
  return { ok: true };
}

export async function saveNavigationMenuAction(input: {
  location: "HEADER" | "FOOTER" | "ANNOUNCEMENT_BAR";
  isActive: boolean;
  items: Array<{ id: string; label: string; href: string; badge?: string }>;
  announcementText?: string;
  announcementHref?: string;
}) {
  const session = await requirePermission("appearance:write");
  if (!db) return { ok: false, error: "DATABASE_URL not configured" };

  const [existing] = await db
    .select()
    .from(navigationMenus)
    .where(eq(navigationMenus.location, input.location))
    .limit(1);

  if (existing) {
    await db
      .update(navigationMenus)
      .set({
        isActive: input.isActive,
        items: input.items,
        announcementText: input.announcementText ?? null,
        announcementHref: input.announcementHref ?? null,
        updatedAt: new Date(),
      })
      .where(eq(navigationMenus.id, existing.id));
  } else {
    await db.insert(navigationMenus).values({
      location: input.location,
      isActive: input.isActive,
      items: input.items,
      announcementText: input.announcementText ?? null,
      announcementHref: input.announcementHref ?? null,
    });
  }

  await writeAuditLog({
    actorId: session.userId,
    impersonatedUserId: session.impersonatedUserId,
    action: "SAVE_NAVIGATION_MENU",
    targetTable: "navigation_menus",
    targetId: input.location,
    afterState: { location: input.location, itemCount: input.items.length },
    ipAddress: session.ipAddress,
  });

  revalidatePlatformConfig([CACHE_TAGS.PLATFORM_CONFIG, CACHE_TAGS.NAVIGATION]);
  return { ok: true };
}

// ============================================================================
// 2. PUCK STUDIO ACTIONS (/admin/studio)
// ============================================================================

export async function savePuckPageAction(input: {
  slug: string;
  title: string;
  layoutData: Record<string, unknown>;
  publish: boolean;
  seoMeta?: { title?: string; description?: string };
}) {
  const session = await requirePermission("studio:write");
  if (!db) return { ok: false, error: "DATABASE_URL not configured" };

  const normalizedSlug = input.slug.startsWith("/") ? input.slug : `/${input.slug}`;

  const [existing] = await db
    .select()
    .from(puckPages)
    .where(eq(puckPages.slug, normalizedSlug))
    .limit(1);

  if (existing) {
    await db
      .update(puckPages)
      .set({
        title: input.title,
        layoutData: input.layoutData,
        isPublished: input.publish ? true : existing.isPublished,
        publishedAt: input.publish ? new Date() : existing.publishedAt,
        seoMeta: input.seoMeta ?? existing.seoMeta,
        updatedAt: new Date(),
      })
      .where(eq(puckPages.id, existing.id));
  } else {
    await db.insert(puckPages).values({
      slug: normalizedSlug,
      title: input.title,
      layoutData: input.layoutData,
      isPublished: input.publish,
      publishedAt: input.publish ? new Date() : null,
      seoMeta: input.seoMeta ?? {},
    });
  }

  await writeAuditLog({
    actorId: session.userId,
    impersonatedUserId: session.impersonatedUserId,
    action: input.publish ? "PUBLISH_PUCK_PAGE" : "SAVE_PUCK_DRAFT",
    targetTable: "puck_pages",
    targetId: normalizedSlug,
    afterState: { slug: normalizedSlug, publish: input.publish },
    ipAddress: session.ipAddress,
  });

  revalidatePlatformConfig([
    CACHE_TAGS.PLATFORM_CONFIG,
    CACHE_TAGS.puckPage(normalizedSlug),
  ]);
  return { ok: true, slug: normalizedSlug };
}

// ============================================================================
// 3. ENGINE ACTIONS (/admin/engine)
// ============================================================================

export async function upsertCategoryAction(input: {
  id?: string;
  slug: string;
  name: string;
  description: string;
  iconName: string;
  minPrizeUsd: string;
  allowedExtensions: string[];
  briefJsonSchema: Record<string, unknown>;
  isActive: boolean;
}) {
  const session = await requirePermission("engine:write");
  if (!db) return { ok: false, error: "DATABASE_URL not configured" };

  if (input.id) {
    await db
      .update(categoriesSchema)
      .set({
        slug: input.slug,
        name: input.name,
        description: input.description,
        iconName: input.iconName,
        minPrizeUsd: input.minPrizeUsd,
        allowedExtensions: input.allowedExtensions,
        briefJsonSchema: input.briefJsonSchema,
        isActive: input.isActive,
        updatedAt: new Date(),
      })
      .where(eq(categoriesSchema.id, input.id));
  } else {
    await db.insert(categoriesSchema).values({
      slug: input.slug,
      name: input.name,
      description: input.description,
      iconName: input.iconName,
      minPrizeUsd: input.minPrizeUsd,
      allowedExtensions: input.allowedExtensions,
      briefJsonSchema: input.briefJsonSchema,
      isActive: input.isActive,
    });
  }

  await writeAuditLog({
    actorId: session.userId,
    impersonatedUserId: session.impersonatedUserId,
    action: "UPSERT_CATEGORY",
    targetTable: "categories_schema",
    targetId: input.slug,
    afterState: { slug: input.slug, minPrizeUsd: input.minPrizeUsd },
    ipAddress: session.ipAddress,
  });

  revalidatePlatformConfig([CACHE_TAGS.PLATFORM_CONFIG, CACHE_TAGS.CATEGORIES]);
  return { ok: true };
}

export async function savePlatformRulesAction(input: {
  tieredCommissions: Array<{
    minPrizeUsd: number;
    maxPrizeUsd: number | null;
    feePercent: number;
  }>;
  splitPoolDefaults: {
    firstPlacePercent: number;
    secondPlacePercent: number;
    thirdPlacePercent: number;
  };
  autoEscrowTimeoutHours: number;
  watermarkConfig: {
    enabled: boolean;
    text: string;
    opacity: number;
    tile: boolean;
  };
  maintenanceMode: boolean;
  maintenanceMessage: string;
}) {
  const session = await requirePermission("engine:write");
  if (!db) return { ok: false, error: "DATABASE_URL not configured" };

  const [existing] = await db.select().from(platformRules).limit(1);

  if (existing) {
    await db
      .update(platformRules)
      .set({
        tieredCommissions: input.tieredCommissions,
        splitPoolDefaults: input.splitPoolDefaults,
        autoEscrowTimeoutHours: input.autoEscrowTimeoutHours,
        watermarkConfig: input.watermarkConfig,
        maintenanceMode: input.maintenanceMode,
        maintenanceMessage: input.maintenanceMessage,
        updatedAt: new Date(),
      })
      .where(eq(platformRules.id, existing.id));
  } else {
    await db.insert(platformRules).values({
      tieredCommissions: input.tieredCommissions,
      splitPoolDefaults: input.splitPoolDefaults,
      autoEscrowTimeoutHours: input.autoEscrowTimeoutHours,
      watermarkConfig: input.watermarkConfig,
      maintenanceMode: input.maintenanceMode,
      maintenanceMessage: input.maintenanceMessage,
    });
  }

  await writeAuditLog({
    actorId: session.userId,
    impersonatedUserId: session.impersonatedUserId,
    action: "UPDATE_PLATFORM_RULES",
    targetTable: "platform_rules",
    afterState: {
      maintenanceMode: input.maintenanceMode,
      autoEscrowTimeoutHours: input.autoEscrowTimeoutHours,
    },
    ipAddress: session.ipAddress,
  });

  revalidatePlatformConfig([CACHE_TAGS.PLATFORM_CONFIG, CACHE_TAGS.PLATFORM_RULES]);
  return { ok: true };
}

export async function upsertCryptoNetworkAction(input: {
  chainId: number;
  name: string;
  tokenSymbol: string;
  tokenAddress: string;
  escrowContractAddress: string;
  treasuryWallet: string;
  rpcUrl: string;
  explorerUrl: string;
  isActive: boolean;
}) {
  const session = await requirePermission("engine:write");
  if (!db) return { ok: false, error: "DATABASE_URL not configured" };

  const [existing] = await db
    .select()
    .from(cryptoNetworks)
    .where(eq(cryptoNetworks.chainId, input.chainId))
    .limit(1);

  if (existing) {
    await db
      .update(cryptoNetworks)
      .set({ ...input, updatedAt: new Date() })
      .where(eq(cryptoNetworks.id, existing.id));
  } else {
    await db.insert(cryptoNetworks).values(input);
  }

  await writeAuditLog({
    actorId: session.userId,
    impersonatedUserId: session.impersonatedUserId,
    action: "UPSERT_CRYPTO_NETWORK",
    targetTable: "crypto_networks",
    targetId: String(input.chainId),
    afterState: { chainId: input.chainId, name: input.name, isActive: input.isActive },
    ipAddress: session.ipAddress,
  });

  revalidatePlatformConfig([CACHE_TAGS.PLATFORM_CONFIG, CACHE_TAGS.CRYPTO_NETWORKS]);
  return { ok: true };
}

export async function updateFeatureFlagAction(input: {
  key: string;
  description?: string;
  status: "OFF" | "ADMIN_ONLY" | "BETA" | "PUBLIC";
}) {
  const session = await requirePermission("engine:write");
  if (!db) return { ok: false, error: "DATABASE_URL not configured" };

  const [existing] = await db
    .select()
    .from(featureFlags)
    .where(eq(featureFlags.key, input.key))
    .limit(1);

  if (existing) {
    await db
      .update(featureFlags)
      .set({
        status: input.status,
        description: input.description ?? existing.description,
        updatedAt: new Date(),
      })
      .where(eq(featureFlags.id, existing.id));
  } else {
    await db.insert(featureFlags).values({
      key: input.key,
      description: input.description ?? "",
      status: input.status,
    });
  }

  await writeAuditLog({
    actorId: session.userId,
    impersonatedUserId: session.impersonatedUserId,
    action: "UPDATE_FEATURE_FLAG",
    targetTable: "feature_flags",
    targetId: input.key,
    beforeState: existing ? { status: existing.status } : null,
    afterState: { status: input.status },
    ipAddress: session.ipAddress,
  });

  revalidatePlatformConfig([CACHE_TAGS.PLATFORM_CONFIG, CACHE_TAGS.FEATURE_FLAGS]);
  return { ok: true };
}

// ============================================================================
// 4. GOD-MODE OPS ACTIONS (/admin/ops)
// ============================================================================

export async function updateRolePermissionsAction(input: {
  role: "USER" | "DESIGNER" | "CLIENT" | "MODERATOR" | "ADMIN" | "SUPER_ADMIN";
  permissions: string[];
}) {
  const session = await requirePermission("ops:rbac");
  if (!db) return { ok: false, error: "DATABASE_URL not configured" };

  const [existing] = await db
    .select()
    .from(rolesPermissions)
    .where(eq(rolesPermissions.role, input.role))
    .limit(1);

  if (existing) {
    await db
      .update(rolesPermissions)
      .set({ permissions: input.permissions, updatedAt: new Date() })
      .where(eq(rolesPermissions.id, existing.id));
  } else {
    await db.insert(rolesPermissions).values(input);
  }

  await writeAuditLog({
    actorId: session.userId,
    impersonatedUserId: session.impersonatedUserId,
    action: "UPDATE_RBAC_MATRIX",
    targetTable: "roles_permissions",
    targetId: input.role,
    afterState: { permissions: input.permissions },
    ipAddress: session.ipAddress,
  });

  revalidatePlatformConfig([CACHE_TAGS.PLATFORM_CONFIG, CACHE_TAGS.RBAC]);
  return { ok: true };
}

export async function createWebhookSubscriptionAction(input: {
  name: string;
  provider: string;
  targetUrlOrChatId: string;
  events: string[];
}) {
  const session = await requirePermission("ops:webhooks");
  if (!db) return { ok: false, error: "DATABASE_URL not configured" };

  await db.insert(webhookSubscriptions).values({
    name: input.name,
    provider: input.provider,
    targetUrlOrChatId: input.targetUrlOrChatId,
    events: input.events,
    isActive: true,
  });

  await writeAuditLog({
    actorId: session.userId,
    impersonatedUserId: session.impersonatedUserId,
    action: "CREATE_WEBHOOK_SUBSCRIPTION",
    targetTable: "webhook_subscriptions",
    targetId: input.name,
    afterState: { provider: input.provider, events: input.events },
    ipAddress: session.ipAddress,
  });

  return { ok: true };
}

export async function sendTestTelegramAlertAction() {
  const session = await requirePermission("ops:webhooks");
  const result = await dispatchWebhookEvent("admin.test_alert", {
    triggeredBy: session.userId,
    message: "God-Mode Test Alert from Sociner Admin Ops",
  });

  await writeAuditLog({
    actorId: session.userId,
    impersonatedUserId: session.impersonatedUserId,
    action: "SEND_TEST_TELEGRAM_ALERT",
    targetTable: "webhook_subscriptions",
    afterState: result,
    ipAddress: session.ipAddress,
  });

  return { ok: true, ...result };
}

export async function addWalletBlacklistAction(input: {
  walletAddress: string;
  reason: string;
}) {
  const session = await requirePermission("ops:security");
  if (!db) return { ok: false, error: "DATABASE_URL not configured" };

  await db.insert(walletBlacklist).values({
    walletAddress: input.walletAddress.toLowerCase(),
    reason: input.reason,
    addedBy: session.userId,
  });

  await writeAuditLog({
    actorId: session.userId,
    impersonatedUserId: session.impersonatedUserId,
    action: "BLACKLIST_WALLET",
    targetTable: "wallet_blacklist",
    targetId: input.walletAddress.toLowerCase(),
    afterState: { reason: input.reason },
    ipAddress: session.ipAddress,
  });

  return { ok: true };
}

export async function purgeGlobalCacheAction() {
  const session = await requirePermission("ops:cache");
  revalidatePlatformConfig([CACHE_TAGS.PLATFORM_CONFIG]);

  await writeAuditLog({
    actorId: session.userId,
    impersonatedUserId: session.impersonatedUserId,
    action: "PURGE_GLOBAL_CACHE",
    targetTable: "system_cache",
    ipAddress: session.ipAddress,
  });

  return { ok: true, purgedAt: new Date().toISOString() };
}

export async function startImpersonationAction(input: {
  targetUserId: string;
  targetUsername: string;
}) {
  const session = await requirePermission("ops:impersonate");
  const cookieStore = await cookies();

  cookieStore.set(IMPERSONATE_COOKIE_ID, input.targetUserId, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
  });
  cookieStore.set(IMPERSONATE_COOKIE_NAME, input.targetUsername, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
  });

  await writeAuditLog({
    actorId: session.userId,
    impersonatedUserId: input.targetUserId,
    action: "START_IMPERSONATION",
    targetTable: "users",
    targetId: input.targetUserId,
    afterState: { targetUsername: input.targetUsername },
    ipAddress: session.ipAddress,
  });

  return { ok: true };
}

export async function stopImpersonationAction() {
  const session = await requirePermission("ops:impersonate");
  const cookieStore = await cookies();

  cookieStore.delete(IMPERSONATE_COOKIE_ID);
  cookieStore.delete(IMPERSONATE_COOKIE_NAME);

  await writeAuditLog({
    actorId: session.userId,
    impersonatedUserId: session.impersonatedUserId,
    action: "STOP_IMPERSONATION",
    targetTable: "users",
    ipAddress: session.ipAddress,
  });

  return { ok: true };
}

// ============================================================================
// 5. USERS & CONTESTS CONTROL ACTIONS (/admin/users & /admin/contests)
// ============================================================================

export async function updateUserControlAction(input: {
  userId: string;
  role: "USER" | "DESIGNER" | "CLIENT" | "MODERATOR" | "ADMIN" | "SUPER_ADMIN";
  isVerified: boolean;
  isBanned: boolean;
}) {
  const session = await requirePermission("users:write");
  if (!db) return { ok: false, error: "DATABASE_URL not configured" };

  await db
    .update(users)
    .set({
      role: input.role,
      isVerified: input.isVerified,
      isBanned: input.isBanned,
      updatedAt: new Date(),
    })
    .where(eq(users.id, input.userId));

  await writeAuditLog({
    actorId: session.userId,
    impersonatedUserId: session.impersonatedUserId,
    action: "UPDATE_USER_CONTROL",
    targetTable: "users",
    targetId: input.userId,
    afterState: {
      role: input.role,
      isVerified: input.isVerified,
      isBanned: input.isBanned,
    },
    ipAddress: session.ipAddress,
  });

  return { ok: true };
}

export async function updateContestControlAction(input: {
  contestId: string;
  status:
    | "DRAFT"
    | "PENDING_ESCROW"
    | "ACTIVE"
    | "JUDGING"
    | "COMPLETED"
    | "CANCELLED"
    | "DISPUTED";
  isBlind: boolean;
}) {
  const session = await requirePermission("contests:write");
  if (!db) return { ok: false, error: "DATABASE_URL not configured" };

  await db
    .update(contests)
    .set({
      status: input.status,
      isBlind: input.isBlind,
      updatedAt: new Date(),
    })
    .where(eq(contests.id, input.contestId));

  await writeAuditLog({
    actorId: session.userId,
    impersonatedUserId: session.impersonatedUserId,
    action: "UPDATE_CONTEST_CONTROL",
    targetTable: "contests",
    targetId: input.contestId,
    afterState: {
      status: input.status,
      isBlind: input.isBlind,
    },
    ipAddress: session.ipAddress,
  });

  return { ok: true };
}

export async function moderateSubmissionAction(input: {
  submissionId: string;
  status: "SUBMITTED" | "SHORTLISTED" | "WINNER" | "RUNNER_UP" | "ELIMINATED";
  rank: number | null;
}) {
  const session = await requirePermission("contests:moderate");
  if (!db) return { ok: false, error: "DATABASE_URL not configured" };

  await db
    .update(submissions)
    .set({
      status: input.status,
      rank: input.rank,
    })
    .where(eq(submissions.id, input.submissionId));

  await writeAuditLog({
    actorId: session.userId,
    impersonatedUserId: session.impersonatedUserId,
    action: "MODERATE_SUBMISSION",
    targetTable: "submissions",
    targetId: input.submissionId,
    afterState: { status: input.status, rank: input.rank },
    ipAddress: session.ipAddress,
  });

  return { ok: true };
}

export async function extendContestDeadlineAction(input: {
  contestId: string;
  extraHours: number;
}) {
  const session = await requirePermission("contests:write");
  if (!db) return { ok: false, error: "DATABASE_URL not configured" };

  const [existing] = await db
    .select()
    .from(contests)
    .where(eq(contests.id, input.contestId))
    .limit(1);

  if (!existing) return { ok: false, error: "Contest not found" };

  const newEndsAt = new Date(
    Math.max(existing.endsAt.getTime(), Date.now()) + input.extraHours * 60 * 60 * 1000
  );

  await db
    .update(contests)
    .set({ endsAt: newEndsAt, updatedAt: new Date() })
    .where(eq(contests.id, input.contestId));

  await writeAuditLog({
    actorId: session.userId,
    impersonatedUserId: session.impersonatedUserId,
    action: "EXTEND_CONTEST_DEADLINE",
    targetTable: "contests",
    targetId: input.contestId,
    beforeState: { endsAt: existing.endsAt.toISOString() },
    afterState: { endsAt: newEndsAt.toISOString(), extraHours: input.extraHours },
    ipAddress: session.ipAddress,
  });

  return { ok: true, newEndsAt: newEndsAt.toISOString() };
}
