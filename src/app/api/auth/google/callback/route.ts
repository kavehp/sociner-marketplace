import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import {
  SESSION_COOKIE_NAME,
  signSessionPayload,
} from "@/modules/admin-control/auth";

function toDeterministicUuid(input: string): string {
  const hex = crypto.createHash("sha256").update(input).digest("hex");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-4${hex.slice(13, 16)}-a${hex.slice(17, 20)}-${hex.slice(20, 32)}`;
}

export async function GET(req: NextRequest) {
  const code = req.nextUrl.searchParams.get("code");
  const state = req.nextUrl.searchParams.get("state");
  const savedState = req.cookies.get("sociner_oauth_state")?.value;

  if (!code || !state || !savedState || state !== savedState) {
    return NextResponse.redirect(new URL("/auth?error=invalid_state", req.url));
  }

  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  if (!clientId || !clientSecret) {
    return NextResponse.redirect(new URL("/auth?error=missing_google_env", req.url));
  }

  const envUrl = process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "");
  const origin =
    envUrl && !envUrl.includes("localhost") ? envUrl : req.nextUrl.origin;
  const redirectUri = `${origin}/api/auth/google/callback`;

  // 1. Exchange authorization code for Google access_token
  const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: redirectUri,
      grant_type: "authorization_code",
    }),
  });

  if (!tokenRes.ok) {
    return NextResponse.redirect(new URL("/auth?error=token_exchange_failed", req.url));
  }

  const tokenData = await tokenRes.json();
  const accessToken = tokenData.access_token as string | undefined;
  if (!accessToken) {
    return NextResponse.redirect(new URL("/auth?error=no_access_token", req.url));
  }

  // 2. Fetch Google user profile
  const userRes = await fetch("https://www.googleapis.com/oauth2/v2/userinfo", {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!userRes.ok) {
    return NextResponse.redirect(new URL("/auth?error=userinfo_failed", req.url));
  }

  const profile = (await userRes.json()) as {
    id: string;
    email: string;
    name?: string;
    picture?: string;
  };

  const email = profile.email.toLowerCase();
  const userId = toDeterministicUuid(`google:${profile.id}`);
  const selectedRole = req.cookies.get("sociner_selected_role")?.value ?? "DESIGNER";
  const mappedRole =
    selectedRole === "CLIENT" ? "CLIENT" : "DESIGNER";

  // 3. Upsert user in Postgres (non-blocking if DB fails)
  if (db) {
    try {
      const [existing] = await db
        .select()
        .from(users)
        .where(eq(users.email, email))
        .limit(1);

      if (!existing) {
        const baseUsername = email.split("@")[0].replace(/[^a-z0-9_]/gi, "_");
        await db
          .insert(users)
          .values({
            id: userId,
            email,
            username: `${baseUsername}_${profile.id.slice(-4)}`,
            displayName: profile.name ?? baseUsername,
            avatarUrl: profile.picture ?? null,
            role: mappedRole,
            isVerified: true,
          })
          .onConflictDoNothing();
      }
    } catch {
      // Proceed even if user upsert fails
    }
  }

  // 4. Create persistent signed session cookie (30 days)
  const thirtyDaysSeconds = 30 * 24 * 60 * 60;
  const sessionToken = signSessionPayload({
    userId,
    email,
    name: profile.name,
    exp: Date.now() + thirtyDaysSeconds * 1000,
  });

  const res = NextResponse.redirect(new URL("/dashboard", req.url));
  res.cookies.delete("sociner_oauth_state");
  res.cookies.set(SESSION_COOKIE_NAME, sessionToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: thirtyDaysSeconds,
  });
  return res;
}
