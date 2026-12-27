import { db } from "@/db";
import { auditLogs, webhookSubscriptions } from "@/db/schema";
import { eq } from "drizzle-orm";

export interface AuditLogInput {
  actorId?: string | null;
  impersonatedUserId?: string | null;
  action: string;
  targetTable: string;
  targetId?: string | null;
  beforeState?: Record<string, unknown> | null;
  afterState?: Record<string, unknown> | null;
  ipAddress?: string | null;
}

export async function writeAuditLog(input: AuditLogInput) {
  if (!db) return;
  try {
    await db.insert(auditLogs).values({
      actorId: input.actorId ?? null,
      impersonatedUserId: input.impersonatedUserId ?? null,
      action: input.action,
      targetTable: input.targetTable,
      targetId: input.targetId ?? null,
      beforeState: input.beforeState ?? null,
      afterState: input.afterState ?? null,
      ipAddress: input.ipAddress ?? null,
    });
  } catch (err) {
    console.error("[AuditLog] Failed to write audit log:", err);
  }
}

export async function dispatchWebhookEvent(
  event: string,
  payload: Record<string, unknown>
) {
  if (!db) return { sent: 0 };

  try {
    const subs = await db
      .select()
      .from(webhookSubscriptions)
      .where(eq(webhookSubscriptions.isActive, true));

    const matching = subs.filter(
      (s) => s.events.includes(event) || s.events.includes("*")
    );

    let sent = 0;
    for (const sub of matching) {
      if (sub.provider === "TELEGRAM") {
        const token = process.env.TELEGRAM_BOT_TOKEN;
        if (!token) continue;
        const text = `🚨 *Sociner Event*: \`${event}\`\n\`\`\`json\n${JSON.stringify(payload, null, 2).slice(0, 1500)}\n\`\`\``;
        await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            chat_id: sub.targetUrlOrChatId,
            text,
            parse_mode: "Markdown",
          }),
        }).catch(() => null);
        sent++;
      } else {
        await fetch(sub.targetUrlOrChatId, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ event, payload, timestamp: new Date().toISOString() }),
        }).catch(() => null);
        sent++;
      }
    }
    return { sent };
  } catch {
    return { sent: 0 };
  }
}
