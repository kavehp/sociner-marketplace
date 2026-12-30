"use client";

import { useState, useTransition } from "react";
import { CheckCircle2, Search } from "lucide-react";
import { updateContestControlAction } from "@/modules/admin-control/actions";

export interface AdminContestRow {
  id: string;
  title: string;
  slug: string;
  prizePoolAmount: string;
  tokenSymbol: string;
  chainId: number;
  status:
    | "DRAFT"
    | "PENDING_ESCROW"
    | "ACTIVE"
    | "JUDGING"
    | "COMPLETED"
    | "CANCELLED"
    | "DISPUTED";
  isBlind: boolean;
  createdAt: string;
}

export function ContestsAdminClient({
  initialContests,
}: {
  initialContests: AdminContestRow[];
}) {
  const [rows, setRows] = useState(initialContests);
  const [query, setQuery] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const filtered = rows.filter(
    (c) =>
      c.title.toLowerCase().includes(query.toLowerCase()) ||
      c.slug.toLowerCase().includes(query.toLowerCase())
  );

  const handleSave = (contest: AdminContestRow) => {
    startTransition(async () => {
      const res = await updateContestControlAction({
        contestId: contest.id,
        status: contest.status,
        isBlind: contest.isBlind,
      });
      setMsg(res.ok ? `Updated contest "${contest.title}"` : res.error ?? "Failed to update");
    });
  };

  return (
    <div className="max-w-6xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Contests Control Panel ({rows.length})</h1>
          <p className="text-sm text-zinc-400">
            Inspect prize pools, override contest lifecycle statuses, and toggle Blind Mode.
          </p>
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-zinc-500" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search contests..."
            className="rounded-lg border border-zinc-700 bg-zinc-950 pl-9 pr-3 py-2 text-sm"
          />
        </div>
      </div>

      {msg && (
        <div className="flex items-center gap-2 rounded-lg border border-indigo-500/40 bg-indigo-500/10 px-4 py-3 text-sm text-indigo-200">
          <CheckCircle2 className="h-4 w-4" />
          {msg}
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-8 text-center text-sm text-zinc-400">
          No contests found in database yet.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-zinc-800 bg-zinc-900/60">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-zinc-800 text-xs uppercase text-zinc-400">
              <tr>
                <th className="px-4 py-3">Contest</th>
                <th className="px-4 py-3">Prize Pool</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Blind Mode</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800">
              {filtered.map((c) => (
                <tr key={c.id}>
                  <td className="px-4 py-3">
                    <div className="font-semibold text-white">{c.title}</div>
                    <div className="text-xs text-zinc-400 font-mono">{c.slug}</div>
                  </td>
                  <td className="px-4 py-3 font-mono font-bold text-cyan-300">
                    {c.prizePoolAmount} {c.tokenSymbol}
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={c.status}
                      onChange={(e) =>
                        setRows((prev) =>
                          prev.map((item) =>
                            item.id === c.id
                              ? { ...item, status: e.target.value as AdminContestRow["status"] }
                              : item
                          )
                        )
                      }
                      className="rounded border border-zinc-700 bg-zinc-950 px-2.5 py-1.5 text-xs"
                    >
                      <option value="DRAFT">DRAFT</option>
                      <option value="PENDING_ESCROW">PENDING_ESCROW</option>
                      <option value="ACTIVE">ACTIVE</option>
                      <option value="JUDGING">JUDGING</option>
                      <option value="COMPLETED">COMPLETED</option>
                      <option value="CANCELLED">CANCELLED</option>
                      <option value="DISPUTED">DISPUTED</option>
                    </select>
                  </td>
                  <td className="px-4 py-3">
                    <input
                      type="checkbox"
                      checked={c.isBlind}
                      onChange={(e) =>
                        setRows((prev) =>
                          prev.map((item) =>
                            item.id === c.id ? { ...item, isBlind: e.target.checked } : item
                          )
                        )
                      }
                      className="h-4 w-4"
                    />
                  </td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => handleSave(c)}
                      className="rounded bg-indigo-600 px-3 py-1 text-xs font-semibold text-white hover:bg-indigo-500"
                    >
                      Save
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
