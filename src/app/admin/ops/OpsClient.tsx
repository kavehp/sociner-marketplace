"use client";

import { useState, useTransition } from "react";
import {
  updateRolePermissionsAction,
  createWebhookSubscriptionAction,
  sendTestTelegramAlertAction,
  addWalletBlacklistAction,
  purgeGlobalCacheAction,
  startImpersonationAction,
} from "@/modules/admin-control/actions";

export function OpsClient({
  recentAuditLogs,
}: {
  recentAuditLogs: Array<{
    id: string;
    action: string;
    targetTable: string;
    targetId: string | null;
    createdAt: string;
  }>;
}) {
  const [role, setRole] = useState<"ADMIN" | "MODERATOR" | "CLIENT" | "DESIGNER">("MODERATOR");
  const [perms, setPerms] = useState("contests:moderate, social:moderate");
  const [tgChatId, setTgChatId] = useState("");
  const [walletAddr, setWalletAddr] = useState("");
  const [walletReason, setWalletReason] = useState("Sanctioned / Fraudulent activity");
  const [impUserId, setImpUserId] = useState("00000000-0000-0000-0000-000000000099");
  const [impUsername, setImpUsername] = useState("studio_kael");
  const [msg, setMsg] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  return (
    <div className="max-w-5xl space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">God-Mode Operations</h1>
          <p className="text-sm text-zinc-400">
            RBAC Matrix, Telegram Event Bus, Wallet Blacklist, Audit Logs, Cache Purge & Impersonation.
          </p>
        </div>
        <button
          disabled={isPending}
          onClick={() =>
            startTransition(async () => {
              const res = await purgeGlobalCacheAction();
              setMsg(res.ok ? `Global cache purged at ${res.purgedAt}` : "Error");
            })
          }
          className="rounded-lg bg-red-600 px-4 py-2 text-xs font-bold text-white hover:bg-red-500"
        >
          Purge Global Cache
        </button>
      </div>

      {msg && (
        <div className="rounded-lg border border-indigo-500/40 bg-indigo-500/10 px-4 py-3 text-sm text-indigo-200">
          {msg}
        </div>
      )}

      {/* Telegram & Webhook Event Bus */}
      <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-400">
            Outbound Webhook & Telegram Event Bus
          </h2>
          <button
            disabled={isPending}
            onClick={() =>
              startTransition(async () => {
                const res = await sendTestTelegramAlertAction();
                setMsg(`Test alert dispatched (sent to ${res.sent} active subscriptions)`);
              })
            }
            className="rounded bg-cyan-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-cyan-500"
          >
            Send Test Alert to Telegram
          </button>
        </div>
        <div className="grid gap-3 md:grid-cols-3">
          <input
            value={tgChatId}
            onChange={(e) => setTgChatId(e.target.value)}
            placeholder="Telegram Chat ID or Webhook URL"
            className="rounded border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm col-span-2"
          />
          <button
            disabled={isPending}
            onClick={() =>
              startTransition(async () => {
                const res = await createWebhookSubscriptionAction({
                  name: "Telegram Ops",
                  provider: "TELEGRAM",
                  targetUrlOrChatId: tgChatId,
                  events: ["*"],
                });
                setMsg(res.ok ? "Webhook subscription added!" : res.error ?? "Error");
              })
            }
            className="rounded bg-zinc-800 px-4 py-2 text-xs font-semibold hover:bg-zinc-700"
          >
            + Add Telegram Subscription
          </button>
        </div>
      </div>

      {/* RBAC Matrix & Impersonation */}
      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-6 space-y-4">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-400">
            RBAC Matrix Editor
          </h2>
          <select
            value={role}
            onChange={(e) => setRole(e.target.value as typeof role)}
            className="w-full rounded border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm"
          >
            <option value="ADMIN">ADMIN</option>
            <option value="MODERATOR">MODERATOR</option>
            <option value="CLIENT">CLIENT</option>
            <option value="DESIGNER">DESIGNER</option>
          </select>
          <input
            value={perms}
            onChange={(e) => setPerms(e.target.value)}
            placeholder="Comma-separated permissions"
            className="w-full rounded border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm font-mono"
          />
          <button
            disabled={isPending}
            onClick={() =>
              startTransition(async () => {
                const res = await updateRolePermissionsAction({
                  role,
                  permissions: perms.split(",").map((s) => s.trim()),
                });
                setMsg(res.ok ? `Updated RBAC for ${role}` : res.error ?? "Error");
              })
            }
            className="rounded bg-zinc-800 px-4 py-2 text-xs font-semibold hover:bg-zinc-700"
          >
            Save Role Permissions
          </button>
        </div>

        <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-6 space-y-4">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-400">
            Impersonate User
          </h2>
          <input
            value={impUserId}
            onChange={(e) => setImpUserId(e.target.value)}
            placeholder="Target User UUID"
            className="w-full rounded border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm font-mono"
          />
          <input
            value={impUsername}
            onChange={(e) => setImpUsername(e.target.value)}
            placeholder="Target Username"
            className="w-full rounded border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm"
          />
          <button
            disabled={isPending}
            onClick={() =>
              startTransition(async () => {
                await startImpersonationAction({
                  targetUserId: impUserId,
                  targetUsername: impUsername,
                });
                setMsg(`Impersonating @${impUsername}. Refreshing banner...`);
              })
            }
            className="rounded bg-amber-600 px-4 py-2 text-xs font-semibold text-white hover:bg-amber-500"
          >
            Start Impersonation
          </button>
        </div>
      </div>

      {/* Wallet Blacklist */}
      <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-6 space-y-4">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-400">
          Wallet Blacklist
        </h2>
        <div className="grid gap-3 md:grid-cols-3">
          <input
            value={walletAddr}
            onChange={(e) => setWalletAddr(e.target.value)}
            placeholder="0x... wallet address"
            className="rounded border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm font-mono"
          />
          <input
            value={walletReason}
            onChange={(e) => setWalletReason(e.target.value)}
            placeholder="Reason"
            className="rounded border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm"
          />
          <button
            disabled={isPending}
            onClick={() =>
              startTransition(async () => {
                const res = await addWalletBlacklistAction({
                  walletAddress: walletAddr,
                  reason: walletReason,
                });
                setMsg(res.ok ? `Blacklisted ${walletAddr}` : res.error ?? "Error");
              })
            }
            className="rounded bg-zinc-800 px-4 py-2 text-xs font-semibold hover:bg-zinc-700"
          >
            Blacklist Wallet
          </button>
        </div>
      </div>

      {/* Audit Log Viewer */}
      <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-6 space-y-4">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-400">
          Immutable Audit Logs (Latest 20)
        </h2>
        {recentAuditLogs.length === 0 ? (
          <p className="text-xs text-zinc-500">
            No audit logs recorded yet (connect DATABASE_URL to persist logs).
          </p>
        ) : (
          <div className="space-y-2 text-xs font-mono">
            {recentAuditLogs.map((log) => (
              <div
                key={log.id}
                className="flex items-center justify-between border-b border-zinc-800 pb-2"
              >
                <span>
                  <strong className="text-indigo-400">{log.action}</strong> on{" "}
                  {log.targetTable} {log.targetId ? `(${log.targetId})` : ""}
                </span>
                <span className="text-zinc-500">{log.createdAt}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
