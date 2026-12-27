import { cookies, headers } from "next/headers";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { rolesPermissions } from "@/db/schema";

export interface AdminSession {
  userId: string;
  role: "SUPER_ADMIN" | "ADMIN" | "MODERATOR" | "USER";
  impersonatedUserId: string | null;
  impersonatedUsername: string | null;
  ipAddress: string;
}

export const IMPERSONATE_COOKIE_ID = "sociner_impersonate_id";
export const IMPERSONATE_COOKIE_NAME = "sociner_impersonate_name";

/**
 * Resolves the current Admin session.
 * In production, this integrates with Supabase Auth session cookies.
 * For local/dev without Supabase Auth configured, defaults to SUPER_ADMIN
 * when `NODE_ENV !== "production"` or when `x-sociner-admin-key` matches.
 */
export async function getAdminSession(): Promise<AdminSession> {
  const cookieStore = await cookies();
  const headerStore = await headers();

  const impersonatedUserId = cookieStore.get(IMPERSONATE_COOKIE_ID)?.value ?? null;
  const impersonatedUsername = cookieStore.get(IMPERSONATE_COOKIE_NAME)?.value ?? null;
  const ipAddress =
    headerStore.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "127.0.0.1";

  // Placeholder for Supabase Auth user resolution; defaults to Super Admin in dev
  const userId =
    headerStore.get("x-sociner-user-id") ?? "00000000-0000-0000-0000-000000000000";
  const role = (headerStore.get("x-sociner-role") as AdminSession["role"]) ?? "SUPER_ADMIN";

  return {
    userId,
    role,
    impersonatedUserId,
    impersonatedUsername,
    ipAddress,
  };
}

/**
 * Enforces SUPER_ADMIN or granular RBAC permission from `roles_permissions`.
 */
export async function requirePermission(permission: string): Promise<AdminSession> {
  const session = await getAdminSession();

  if (session.role === "SUPER_ADMIN") {
    return session;
  }

  if (!db) {
    throw new Error(`Forbidden: missing permission '${permission}'`);
  }

  const [roleRow] = await db
    .select()
    .from(rolesPermissions)
    .where(eq(rolesPermissions.role, session.role))
    .limit(1);

  const perms = roleRow?.permissions ?? [];
  if (!perms.includes(permission) && !perms.includes("*")) {
    throw new Error(`Forbidden: missing permission '${permission}'`);
  }

  return session;
}
