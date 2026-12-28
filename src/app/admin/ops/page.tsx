import { Suspense } from "react";
import { desc } from "drizzle-orm";
import { db } from "@/db";
import { auditLogs } from "@/db/schema";
import { OpsClient } from "./OpsClient";

async function OpsContent() {
  let logs: Array<{
    id: string;
    action: string;
    targetTable: string;
    targetId: string | null;
    createdAt: string;
  }> = [];

  if (db) {
    try {
      const rows = await db
        .select()
        .from(auditLogs)
        .orderBy(desc(auditLogs.createdAt))
        .limit(20);
      logs = rows.map((r) => ({
        id: r.id,
        action: r.action,
        targetTable: r.targetTable,
        targetId: r.targetId,
        createdAt: r.createdAt.toISOString(),
      }));
    } catch {
      logs = [];
    }
  }

  return <OpsClient recentAuditLogs={logs} />;
}

export default function AdminOpsPage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-zinc-400">Loading God-Mode Ops...</div>}>
      <OpsContent />
    </Suspense>
  );
}
