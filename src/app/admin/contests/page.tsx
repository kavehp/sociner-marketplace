import { Suspense } from "react";
import { desc } from "drizzle-orm";
import { db } from "@/db";
import { contests } from "@/db/schema";
import { ContestsAdminClient, type AdminContestRow } from "./ContestsAdminClient";

async function ContestsContent() {
  let rows: AdminContestRow[] = [];
  if (db) {
    try {
      const result = await db
        .select()
        .from(contests)
        .orderBy(desc(contests.createdAt))
        .limit(100);
      rows = result.map((c) => ({
        id: c.id,
        title: c.title,
        slug: c.slug,
        prizePoolAmount: c.prizePoolAmount,
        tokenSymbol: c.tokenSymbol,
        chainId: c.chainId,
        status: c.status,
        isBlind: c.isBlind,
        createdAt: c.createdAt.toISOString(),
      }));
    } catch {
      rows = [];
    }
  }

  return <ContestsAdminClient initialContests={rows} />;
}

export default function AdminContestsPage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-zinc-400">Loading Contests...</div>}>
      <ContestsContent />
    </Suspense>
  );
}
