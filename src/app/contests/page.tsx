import Link from "next/link";
import { desc, inArray, or, eq } from "drizzle-orm";
import { db } from "@/db";
import { contests } from "@/db/schema";
import { getAdminSession } from "@/modules/admin-control/auth";
import { Trophy, Plus, EyeOff } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

export const dynamic = "force-dynamic";

export default async function ContestsListPage() {
  const session = await getAdminSession();
  const isSuperAdmin = session.role === "SUPER_ADMIN";

  const rows = db
    ? await db
        .select()
        .from(contests)
        .where(
          isSuperAdmin
            ? undefined
            : session.userId
              ? or(
                  inArray(contests.status, ["ACTIVE", "JUDGING", "COMPLETED"]),
                  eq(contests.clientId, session.userId)
                )
              : inArray(contests.status, ["ACTIVE", "JUDGING", "COMPLETED"])
        )
        .orderBy(desc(contests.createdAt))
        .limit(24)
        .catch(() => [])
    : [];

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <main className="flex-1 mx-auto w-full max-w-6xl px-4 sm:px-6 py-12 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">Active Design Contests</h1>
            <p className="mt-1 text-sm opacity-75">
              Guaranteed crypto prize pools locked in L2 smart contracts or platform escrow.
            </p>
          </div>
          <Link
            href="/contests/new"
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold shrink-0"
            style={{
              backgroundColor: "var(--primary)",
              color: "var(--primary-foreground)",
              borderRadius: "var(--radius)",
            }}
          >
            <Plus className="h-4 w-4" /> Launch Contest
          </Link>
        </div>

        {rows.length === 0 ? (
          <div
            className="border p-10 text-center text-sm opacity-75"
            style={{ borderColor: "var(--border)", borderRadius: "var(--radius)" }}
          >
            No active contests yet. Click <strong>Launch Contest</strong> to create the first one!
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-3">
            {rows.map((c) => (
              <Link
                key={c.id}
                href={`/contests/${c.slug}`}
                className="block border p-6 space-y-4 transition hover:translate-y-[-2px]"
                style={{
                  backgroundColor: "var(--card)",
                  borderColor: "var(--border)",
                  borderRadius: "var(--radius)",
                }}
              >
                <div className="flex items-center justify-between text-xs opacity-70">
                  <span>{c.status}</span>
                  <span className="inline-flex items-center gap-1">
                    {c.isBlind && <EyeOff className="h-3 w-3" />}
                    {c.isBlind ? "Blind" : "Open"}
                  </span>
                </div>
                <h2 className="text-lg font-semibold">{c.title}</h2>
                <div className="flex items-center gap-1.5 font-bold" style={{ color: "var(--accent)" }}>
                  <Trophy className="h-4 w-4" /> {Number(c.prizePoolAmount).toLocaleString()} {c.tokenSymbol}
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
