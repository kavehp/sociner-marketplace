import crypto from "crypto";
import { cookies, headers } from "next/headers";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { rolesPermissions } from "@/db/schema";

export interface AdminSession {
  userId: string;
  email: string | null;
  role: "SUPER_ADMIN" | "ADMIN" | "MODERATOR" | "USER";
  impersonatedUserId: string | null;
  impersonatedUsername: string | null;
  ipAddress: string;
}

export const IMPERSONATE_COOKIE_ID = "sociner_impersonate_id";
export const IMPERSONATE_COOKIE_NAME = "sociner_impersonate_name";
export const SESSION_COOKIE_NAME = "sociner_session";

const SUPER_ADMIN_EMAILS = (
  process.env.SUPER_ADMIN_EMAILS ?? "kaveh.pajouhan@gmail.com"
)
  .split(",")
  .map((e) => e.trim().toLowerCase());

function getSessionSecret(): string {
  return (
    process.env.AUTH_SECRET ??
    process.env.GOOGLE_CLIENT_SECRET ??
    process.env.REVALIDATION_SECRET ??
    "sociner-fallback-secret"
  );
}

export function signSessionPayload(payload: {
  userId: string;
  email: string;
  name?: string;
  exp: number;
}): string {
  const data = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const sig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(data)
    .digest("base64url");
  return `${data}.${sig}`;
}

export function verifySessionToken(token: string): {
  userId: string;
  email: string;
  name?: string;
  exp: number;
} | null {
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [data, sig] = parts;
  const expected = crypto
    .createHmac("sha256", getSessionSecret())
    .update(data)
    .digest("base64url");

  const a = Buffer.from(sig, "utf8");
  const b = Buffer.from(expected, "utf8");
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;

  try {
    const parsed = JSON.parse(Buffer.from(data, "base64url").toString("utf8"));
    if (!parsed?.exp || Date.now() > parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
}

/**
 * Resolves the current Admin session.
 * Priority:
 * 1. Direct Google OAuth `sociner_session` signed cookie
 * 2. Supabase Auth cookie (if NEXT_PUBLIC_SUPABASE_URL is configured)
 * 3. Local dev fallback (when neither Google OAuth nor Supabase Auth is configured)
 */
export async function getAdminSession(): Promise<AdminSession> {
  const cookieStore = await cookies();
  const headerStore = await headers();

  const impersonatedUserId = cookieStore.get(IMPERSONATE_COOKIE_ID)?.value ?? null;
  const impersonatedUsername = cookieStore.get(IMPERSONATE_COOKIE_NAME)?.value ?? null;
  const ipAddress =
    headerStore.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "127.0.0.1";

  // 1. Direct Google OAuth signed session
  const sessionCookie = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (sessionCookie) {
    const verified = verifySessionToken(sessionCookie);
    if (verified?.email) {
      const email = verified.email.toLowerCase();
      const isSuperAdmin = SUPER_ADMIN_EMAILS.includes(email);
      return {
        userId: verified.userId,
        email,
        role: isSuperAdmin ? "SUPER_ADMIN" : "USER",
        impersonatedUserId,
        impersonatedUsername,
        ipAddress,
      };
    }
  }

  // 2. If direct Google OAuth or Supabase Auth is configured, require valid session
  const googleConfigured = Boolean(process.env.GOOGLE_CLIENT_ID);
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseApiKey =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
    process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (supabaseUrl) {
    const authCookie = cookieStore
      .getAll()
      .find(
        (c) =>
          c.name === "sb-sociner-auth-token" ||
          (c.name.startsWith("sb-") && c.name.endsWith("-auth-token"))
      );

    if (authCookie && supabaseApiKey) {
      try {
        const parsed = JSON.parse(decodeURIComponent(authCookie.value));
        const accessToken = Array.isArray(parsed) ? parsed[0] : parsed?.access_token;
        if (accessToken) {
          const res = await fetch(`${supabaseUrl}/auth/v1/user`, {
            headers: {
              Authorization: `Bearer ${accessToken}`,
              apikey: supabaseApiKey,
            },
            cache: "no-store",
          });
          if (res.ok) {
            const user = await res.json();
            const email = (user?.email ?? "").toLowerCase();
            const isSuperAdmin = SUPER_ADMIN_EMAILS.includes(email);
            return {
              userId: user.id,
              email,
              role: isSuperAdmin ? "SUPER_ADMIN" : "USER",
              impersonatedUserId,
              impersonatedUsername,
              ipAddress,
            };
          }
        }
      } catch {
        // Invalid cookie
      }
    }
  }

  if (googleConfigured || supabaseUrl) {
    return {
      userId: "",
      email: null,
      role: "USER",
      impersonatedUserId: null,
      impersonatedUsername: null,
      ipAddress,
    };
  }

  // 3. Local dev fallback when no auth provider env is configured
  const userId =
    headerStore.get("x-sociner-user-id") ?? "00000000-0000-0000-0000-000000000000";
  const role = (headerStore.get("x-sociner-role") as AdminSession["role"]) ?? "SUPER_ADMIN";

  return {
    userId,
    email: "kaveh.pajouhan@gmail.com",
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

  if (!db || !session.userId) {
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
