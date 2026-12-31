import Link from "next/link";
import { desc, inArray, or, eq } from "drizzle-orm";
import { db } from "@/db";
import { contests } from "@/db/schema";
import { getAdminSession } from "@/modules/admin-control/auth";
import { Plus } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { StatusBadge } from "@/components/brand/StatusBadge";
import { CryptoMetric } from "@/components/brand/CryptoMetric";
import { Card, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";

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
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border)] pb-6">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight">Active Design Contests</h1>
            <p className="mt-1.5 text-sm text-[var(--muted-foreground)]">
              Guaranteed crypto prize pools locked in smart contracts or verified platform escrow.
            </p>
          </div>
          <Link
            href="/contests/new"
            className="inline-flex h-10 items-center gap-2 rounded-md px-4 text-sm font-semibold shrink-0 transition-opacity hover:opacity-90"
            style={{
              backgroundColor: "var(--primary)",
              color: "var(--primary-foreground)",
            }}
          >
            <Plus className="h-4 w-4" /> Launch Contest
          </Link>
        </div>

        {rows.length === 0 ? (
          <Card className="p-10 text-center text-sm text-[var(--muted-foreground)]">
            No active contests yet. Click <strong>Launch Contest</strong> to create the first one.
          </Card>
        ) : (
          <div className="grid gap-6 md:grid-cols-3">
            {rows.map((c) => (
              <Link key={c.id} href={`/contests/${c.slug}`} className="block group">
                <Card className="h-full flex flex-col justify-between">
                  <CardHeader className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <StatusBadge
                        variant={c.status === "ACTIVE" ? "escrow-locked" : "verified"}
                        label={c.status}
                      />
                      {c.isBlind && <StatusBadge variant="blind" />}
                    </div>
                    <CardTitle className="text-base leading-snug group-hover:text-[#10B981] transition-colors">
                      {c.title}
                    </CardTitle>
                  </CardHeader>
                  <CardFooter className="justify-between border-t border-[var(--border)] pt-4">
                    <CryptoMetric
                      type="amount"
                      value={Number(c.prizePoolAmount).toLocaleString()}
                      unit={c.tokenSymbol}
                      className="text-base"
                    />
                    <span className="font-tech text-xs text-[var(--muted-foreground)]">
                      {c.splitPoolConfig.firstPlacePercent}/
                      {c.splitPoolConfig.secondPlacePercent}/
                      {c.splitPoolConfig.thirdPlacePercent}%
                    </span>
                  </CardFooter>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
