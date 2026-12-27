"use client";

import { useState, useTransition } from "react";
import { ExternalLink, ShieldAlert, CheckCircle2 } from "lucide-react";
import { EXPLORER_URLS } from "@/modules/crypto-escrow/wagmi.config";
import { resolveDisputeAction } from "@/modules/crypto-escrow/actions";

export interface FinanceTxRow {
  id: string;
  contestId: string | null;
  txType: string;
  escrowMethod: string;
  chainId: number;
  tokenSymbol: string;
  amount: string;
  txHash: string | null;
  status: string;
  escrowState: "UNFUNDED" | "LOCKED" | "DISPUTED" | "RELEASED";
  createdAt: string;
}

export function FinanceClient({
  initialTxs,
}: {
  initialTxs: FinanceTxRow[];
}) {
  const [txs, setTxs] = useState(initialTxs);
  const [recipient, setRecipient] = useState("0x0000000000000000000000000000000000000001");
  const [msg, setMsg] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleResolve = (
    contestId: string,
    outcome: "RELEASE_TO_WINNER" | "REFUND_TO_CLIENT"
  ) => {
    startTransition(async () => {
      const res = await resolveDisputeAction({
        contestId,
        outcome,
        recipientAddress: recipient,
      });
      if (res.ok) {
        setTxs((prev) =>
          prev.map((t) =>
            t.contestId === contestId ? { ...t, escrowState: "RELEASED" } : t
          )
        );
        setMsg(`Dispute resolved for contest ${contestId} (${outcome})`);
      }
    });
  };

  return (
    <div className="max-w-6xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Admin Escrow & Dispute Panel</h1>
        <p className="text-sm text-zinc-400">
          All on-chain L2 & Exchange crypto transactions. State transitions are verified
          server-side via RPC receipt or HMAC-signed webhook.
        </p>
      </div>

      {msg && (
        <div className="flex items-center gap-2 rounded-lg border border-indigo-500/40 bg-indigo-500/10 px-4 py-3 text-sm text-indigo-200">
          <CheckCircle2 className="h-4 w-4" />
          {msg}
        </div>
      )}

      <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-4 flex items-center gap-4">
        <label className="text-xs font-semibold uppercase text-zinc-400">
          Dispute Recipient Wallet:
        </label>
        <input
          value={recipient}
          onChange={(e) => setRecipient(e.target.value)}
          className="flex-1 rounded border border-zinc-700 bg-zinc-950 px-3 py-1.5 text-xs font-mono"
        />
      </div>

      <div className="overflow-x-auto rounded-xl border border-zinc-800 bg-zinc-900/60">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-zinc-800 text-xs uppercase text-zinc-400">
            <tr>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Method</th>
              <th className="px-4 py-3">Amount</th>
              <th className="px-4 py-3">Escrow Status</th>
              <th className="px-4 py-3">TxHash</th>
              <th className="px-4 py-3">Dispute Controls</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800">
            {txs.map((tx) => {
              const explorerBase = EXPLORER_URLS[tx.chainId] ?? "https://basescan.org/tx/";
              return (
                <tr key={tx.id}>
                  <td className="px-4 py-3 font-medium">{tx.txType}</td>
                  <td className="px-4 py-3 text-xs text-zinc-400">{tx.escrowMethod}</td>
                  <td className="px-4 py-3 font-mono font-semibold text-cyan-300">
                    {tx.amount} {tx.tokenSymbol}
                  </td>
                  <td className="px-4 py-3">
                    <span className="rounded-full border border-zinc-700 px-2.5 py-0.5 text-xs font-semibold">
                      {tx.escrowState}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs">
                    {tx.txHash ? (
                      <a
                        href={`${explorerBase}${tx.txHash}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-indigo-400 hover:underline"
                      >
                        {tx.txHash.slice(0, 10)}...{tx.txHash.slice(-6)}
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    ) : (
                      <span className="text-zinc-500">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    {tx.contestId &&
                    (tx.escrowState === "LOCKED" || tx.escrowState === "DISPUTED") ? (
                      <div className="flex gap-2">
                        <button
                          disabled={isPending}
                          onClick={() => handleResolve(tx.contestId!, "RELEASE_TO_WINNER")}
                          className="inline-flex items-center gap-1 rounded bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-emerald-500"
                        >
                          <ShieldAlert className="h-3 w-3" /> Release
                        </button>
                        <button
                          disabled={isPending}
                          onClick={() => handleResolve(tx.contestId!, "REFUND_TO_CLIENT")}
                          className="rounded bg-amber-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-amber-500"
                        >
                          Refund
                        </button>
                      </div>
                    ) : (
                      <span className="text-xs text-zinc-500">Settled</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
