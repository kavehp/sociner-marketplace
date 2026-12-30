import { Suspense } from "react";
import { desc } from "drizzle-orm";
import { db } from "@/db";
import { contests, submissions, users } from "@/db/schema";
import { ContestsAdminClient, type AdminContestRow } from "./ContestsAdminClient";

async function ContestsContent() {
  let rows: AdminContestRow[] = [];
  if (db) {
    try {
      const [contestRows, submissionRows, userRows] = await Promise.all([
        db.select().from(contests).orderBy(desc(contests.createdAt)).limit(100),
        db.select().from(submissions).orderBy(desc(submissions.createdAt)).limit(500),
        db.select().from(users).limit(500),
      ]);

      const userMap = new Map(userRows.map((u) => [u.id, u]));

      rows = contestRows.map((c) => {
        const client = userMap.get(c.clientId);
        const subs = submissionRows
          .filter((s) => s.contestId === c.id)
          .map((s) => {
            const designer = userMap.get(s.designerId);
            return {
              id: s.id,
              title: s.title,
              designerId: s.designerId,
              designerUsername: designer?.username ?? "unknown",
              designerEmail: designer?.email ?? "",
              designerIsBanned: designer?.isBanned ?? false,
              isSelfDealing: s.designerId === c.clientId,
              publicPreviewKey: s.publicPreviewKey,
              fileExtension: s.fileExtension,
              status: s.status,
              rank: s.rank,
            };
          });

        return {
          id: c.id,
          title: c.title,
          slug: c.slug,
          clientId: c.clientId,
          clientUsername: client?.username ?? "unknown",
          clientEmail: client?.email ?? "",
          prizePoolAmount: c.prizePoolAmount,
          tokenSymbol: c.tokenSymbol,
          chainId: c.chainId,
          escrowMethod: c.escrowMethod,
          splitPoolConfig: c.splitPoolConfig,
          status: c.status,
          isBlind: c.isBlind,
          endsAt: c.endsAt.toISOString(),
          createdAt: c.createdAt.toISOString(),
          submissions: subs,
        };
      });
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
