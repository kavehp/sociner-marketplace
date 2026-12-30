"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  Search,
  ShieldAlert,
  Coins,
} from "lucide-react";
import {
  updateContestControlAction,
  moderateSubmissionAction,
  extendContestDeadlineAction,
} from "@/modules/admin-control/actions";

export interface AdminSubmissionRow {
  id: string;
  title: string;
  designerId: string;
  designerUsername: string;
  designerEmail: string;
  designerIsBanned: boolean;
  isSelfDealing: boolean;
  publicPreviewKey: string;
  fileExtension: string;
  status: "SUBMITTED" | "SHORTLISTED" | "WINNER" | "RUNNER_UP" | "ELIMINATED";
  rank: number | null;
}

export interface AdminContestRow {
  id: string;
  title: string;
  slug: string;
  clientId: string;
  clientUsername: string;
  clientEmail: string;
  prizePoolAmount: string;
  tokenSymbol: string;
  chainId: number;
  escrowMethod: string;
  splitPoolConfig: {
    firstPlacePercent: number;
    secondPlacePercent: number;
    thirdPlacePercent: number;
  };
  status:
    | "DRAFT"
    | "PENDING_ESCROW"
    | "ACTIVE"
    | "JUDGING"
    | "COMPLETED"
    | "CANCELLED"
    | "DISPUTED";
  isBlind: boolean;
  endsAt: string;
  createdAt: string;
  submissions: AdminSubmissionRow[];
}

export function ContestsAdminClient({
  initialContests,
}: {
  initialContests: AdminContestRow[];
}) {
  const [rows, setRows] = useState(initialContests);
  const [query, setQuery] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(
    initialContests[0]?.id ?? null
  );
  const [msg, setMsg] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const filtered = rows.filter(
    (c) =>
      c.title.toLowerCase().includes(query.toLowerCase()) ||
      c.slug.toLowerCase().includes(query.toLowerCase()) ||
      c.clientUsername.toLowerCase().includes(query.toLowerCase())
  );

  const handleSaveContest = (contest: AdminContestRow) => {
    startTransition(async () => {
      const res = await updateContestControlAction({
        contestId: contest.id,
        status: contest.status,
        isBlind: contest.isBlind,
      });
      setMsg(res.ok ? `Updated contest "${contest.title}"` : res.error ?? "Failed to update");
    });
  };

  const handleExtend = (contestId: string, extraHours: number) => {
    startTransition(async () => {
      const res = await extendContestDeadlineAction({ contestId, extraHours });
      if (res.ok && res.newEndsAt) {
        setRows((prev) =>
          prev.map((c) => (c.id === contestId ? { ...c, endsAt: res.newEndsAt! } : c))
        );
        setMsg(`Extended deadline by +${extraHours}h`);
      }
    });
  };

  const handleFreezeDispute = (contest: AdminContestRow) => {
    startTransition(async () => {
      const res = await updateContestControlAction({
        contestId: contest.id,
        status: "DISPUTED",
        isBlind: contest.isBlind,
      });
      if (res.ok) {
        setRows((prev) =>
          prev.map((c) => (c.id === contest.id ? { ...c, status: "DISPUTED" } : c))
        );
        setMsg(`Escrow frozen (DISPUTED) for "${contest.title}"`);
      }
    });
  };

  const handleModerateSub = (contestId: string, sub: AdminSubmissionRow) => {
    startTransition(async () => {
      const res = await moderateSubmissionAction({
        submissionId: sub.id,
        status: sub.status,
        rank: sub.rank,
      });
      setMsg(res.ok ? `Moderated "${sub.title}" -> ${sub.status}` : res.error ?? "Failed");
    });
  };

  return (
    <div className="max-w-6xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Contests Fairness &amp; Security Control ({rows.length})</h1>
          <p className="text-sm text-zinc-400">
            Inspect blind submissions, detect self-dealing fraud, freeze disputed escrows, and override ranks.
          </p>
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-zinc-500" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search contests or hosts..."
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
        <div className="space-y-4">
          {filtered.map((c) => {
            const selfDealingCount = c.submissions.filter((s) => s.isSelfDealing).length;
            const bannedCount = c.submissions.filter((s) => s.designerIsBanned).length;
            const isExpanded = expandedId === c.id;

            return (
              <div
                key={c.id}
                className="rounded-xl border border-zinc-800 bg-zinc-900/60 overflow-hidden"
              >
                {/* Contest Summary Row */}
                <div className="p-5 flex flex-wrap items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-white text-base">{c.title}</span>
                      {c.isBlind && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-zinc-700 bg-zinc-800 px-2 py-0.5 text-[11px] text-zinc-300">
                          <EyeOff className="h-3 w-3" /> Blind
                        </span>
                      )}
                      {selfDealingCount > 0 && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-red-500/40 bg-red-500/10 px-2.5 py-0.5 text-[11px] font-bold text-red-300">
                          <AlertTriangle className="h-3 w-3" /> Self-Entry Fraud Alert ({selfDealingCount})
                        </span>
                      )}
                      {bannedCount > 0 && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/40 bg-amber-500/10 px-2.5 py-0.5 text-[11px] font-bold text-amber-300">
                          Banned Designer ({bannedCount})
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-zinc-400 font-mono">
                      Host: @{c.clientUsername} · Split: {c.splitPoolConfig.firstPlacePercent}/{c.splitPoolConfig.secondPlacePercent}/{c.splitPoolConfig.thirdPlacePercent}% · Entries: {c.submissions.length} · Ends: {c.endsAt.slice(0, 10)}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-sm font-bold text-cyan-300 mr-2">
                      {c.prizePoolAmount} {c.tokenSymbol}
                    </span>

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

                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => handleSaveContest(c)}
                      className="rounded bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-500"
                    >
                      Save
                    </button>

                    <button
                      type="button"
                      onClick={() => setExpandedId(isExpanded ? null : c.id)}
                      className="inline-flex items-center gap-1 rounded border border-zinc-700 px-3 py-1.5 text-xs font-semibold hover:bg-zinc-800"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      {isExpanded ? "Hide Controls" : `Inspect (${c.submissions.length})`}
                    </button>
                  </div>
                </div>

                {/* Expanded Fairness, Security & Submissions Drawer */}
                {isExpanded && (
                  <div className="border-t border-zinc-800 bg-zinc-950/60 p-5 space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <label className="inline-flex items-center gap-2 rounded border border-zinc-800 bg-zinc-900 px-3 py-1.5 text-xs cursor-pointer">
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
                          />
                          Blind Contest Mode
                        </label>
                        <button
                          type="button"
                          disabled={isPending}
                          onClick={() => handleExtend(c.id, 48)}
                          className="inline-flex items-center gap-1 rounded border border-zinc-700 px-3 py-1.5 text-xs hover:bg-zinc-800"
                        >
                          <Clock className="h-3.5 w-3.5" /> Extend +48h
                        </button>
                        <button
                          type="button"
                          disabled={isPending}
                          onClick={() => handleFreezeDispute(c)}
                          className="inline-flex items-center gap-1 rounded border border-red-500/40 bg-red-500/10 px-3 py-1.5 text-xs font-semibold text-red-300 hover:bg-red-500/20"
                        >
                          <ShieldAlert className="h-3.5 w-3.5" /> Freeze Escrow (Dispute)
                        </button>
                      </div>

                      <Link
                        href="/admin/finance"
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-300 hover:underline"
                      >
                        <Coins className="h-3.5 w-3.5" /> Open Escrow &amp; Payout Panel →
                      </Link>
                    </div>

                    {/* Submissions Moderation Table */}
                    {c.submissions.length === 0 ? (
                      <p className="text-xs text-zinc-500">No submissions uploaded yet.</p>
                    ) : (
                      <div className="overflow-x-auto rounded-lg border border-zinc-800">
                        <table className="w-full text-left text-xs">
                          <thead className="border-b border-zinc-800 bg-zinc-900 text-zinc-400 uppercase">
                            <tr>
                              <th className="px-3 py-2.5">Preview &amp; Entry</th>
                              <th className="px-3 py-2.5">Designer</th>
                              <th className="px-3 py-2.5">Fair-Play Flag</th>
                              <th className="px-3 py-2.5">Status</th>
                              <th className="px-3 py-2.5">Rank</th>
                              <th className="px-3 py-2.5">Moderate</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-zinc-800">
                            {c.submissions.map((sub) => (
                              <tr key={sub.id}>
                                <td className="px-3 py-2.5">
                                  <div className="flex items-center gap-3">
                                    <img
                                      src={sub.publicPreviewKey}
                                      alt={sub.title}
                                      className="h-10 w-14 rounded object-cover border border-zinc-700"
                                    />
                                    <div>
                                      <div className="font-semibold text-white">{sub.title}</div>
                                      <div className="text-[11px] text-zinc-500 font-mono">
                                        {sub.fileExtension}
                                      </div>
                                    </div>
                                  </div>
                                </td>
                                <td className="px-3 py-2.5 font-mono text-zinc-300">
                                  @{sub.designerUsername}
                                </td>
                                <td className="px-3 py-2.5">
                                  {sub.isSelfDealing ? (
                                    <span className="text-red-400 font-bold">
                                      ⚠ Host = Designer
                                    </span>
                                  ) : sub.designerIsBanned ? (
                                    <span className="text-amber-400 font-bold">Banned User</span>
                                  ) : (
                                    <span className="text-emerald-400">Clean</span>
                                  )}
                                </td>
                                <td className="px-3 py-2.5">
                                  <select
                                    value={sub.status}
                                    onChange={(e) =>
                                      setRows((prev) =>
                                        prev.map((item) =>
                                          item.id === c.id
                                            ? {
                                                ...item,
                                                submissions: item.submissions.map((s) =>
                                                  s.id === sub.id
                                                    ? {
                                                        ...s,
                                                        status: e.target.value as AdminSubmissionRow["status"],
                                                      }
                                                    : s
                                                ),
                                              }
                                            : item
                                        )
                                      )
                                    }
                                    className="rounded border border-zinc-700 bg-zinc-950 px-2 py-1 text-xs"
                                  >
                                    <option value="SUBMITTED">SUBMITTED</option>
                                    <option value="SHORTLISTED">SHORTLISTED</option>
                                    <option value="WINNER">WINNER</option>
                                    <option value="RUNNER_UP">RUNNER_UP</option>
                                    <option value="ELIMINATED">ELIMINATED</option>
                                  </select>
                                </td>
                                <td className="px-3 py-2.5">
                                  <select
                                    value={sub.rank ?? ""}
                                    onChange={(e) =>
                                      setRows((prev) =>
                                        prev.map((item) =>
                                          item.id === c.id
                                            ? {
                                                ...item,
                                                submissions: item.submissions.map((s) =>
                                                  s.id === sub.id
                                                    ? {
                                                        ...s,
                                                        rank: e.target.value ? Number(e.target.value) : null,
                                                      }
                                                    : s
                                                ),
                                              }
                                            : item
                                        )
                                      )
                                    }
                                    className="rounded border border-zinc-700 bg-zinc-950 px-2 py-1 text-xs"
                                  >
                                    <option value="">None</option>
                                    <option value="1">1st</option>
                                    <option value="2">2nd</option>
                                    <option value="3">3rd</option>
                                  </select>
                                </td>
                                <td className="px-3 py-2.5">
                                  <button
                                    type="button"
                                    disabled={isPending}
                                    onClick={() => handleModerateSub(c.id, sub)}
                                    className="rounded bg-zinc-800 px-2.5 py-1 text-xs font-semibold hover:bg-zinc-700"
                                  >
                                    Apply
                                  </button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
