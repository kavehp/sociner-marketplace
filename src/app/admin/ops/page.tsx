import { desc } from "drizzle-orm";
import { db } from "@/db";
import { auditLogs } from "@/db/schema";
import { OpsClient } from "./OpsClient";

export default async function AdminOpsPage() {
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
