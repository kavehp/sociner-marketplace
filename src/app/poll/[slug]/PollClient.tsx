"use client";

import { useState, useTransition } from "react";
import { CheckCircle2, Share2 } from "lucide-react";
import { castPollVoteAction } from "@/modules/social/actions";

export function PollClient({
  pollId,
  question,
  initialOptions,
  alreadyVotedOptionId,
}: {
  pollId: string;
  question: string;
  initialOptions: Array<{ id: string; label: string; votes: number }>;
  alreadyVotedOptionId: string | null;
}) {
  const [options, setOptions] = useState(initialOptions);
  const [votedId, setVotedId] = useState<string | null>(alreadyVotedOptionId);
  const [msg, setMsg] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const totalVotes = options.reduce((sum, o) => sum + o.votes, 0) || 1;

  const handleVote = (optionId: string) => {
    if (votedId) return;
    startTransition(async () => {
      const res = await castPollVoteAction(pollId, optionId);
      if (res.ok) {
        setVotedId(optionId);
        setOptions((prev) =>
          prev.map((o) => (o.id === optionId ? { ...o, votes: o.votes + 1 } : o))
        );
        setMsg("Vote recorded! Thanks for helping pick the winner.");
      } else {
        setMsg(res.error ?? "Could not record vote.");
      }
    });
  };

  return (
    <div className="mx-auto max-w-2xl px-6 py-16 space-y-6">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wider opacity-70">
          Sociner Finalist Poll
        </span>
        <button
          onClick={() => {
            navigator.clipboard?.writeText(window.location.href);
            setMsg("Poll link copied to clipboard!");
          }}
          className="inline-flex items-center gap-1.5 border px-3 py-1 text-xs"
          style={{ borderColor: "var(--border)", borderRadius: "var(--radius)" }}
        >
          <Share2 className="h-3.5 w-3.5" /> Share Poll
        </button>
      </div>

      <h1 className="text-3xl font-bold">{question}</h1>

      {msg && (
        <div
          className="flex items-center gap-2 border p-3 text-sm"
          style={{
            borderColor: "var(--accent)",
            backgroundColor: "var(--card)",
            borderRadius: "var(--radius)",
          }}
        >
          <CheckCircle2 className="h-4 w-4" style={{ color: "var(--accent)" }} />
          {msg}
        </div>
      )}

      <div className="space-y-3">
        {options.map((opt) => {
          const pct = Math.round((opt.votes / totalVotes) * 100);
          const isSelected = votedId === opt.id;
          return (
            <button
              key={opt.id}
              disabled={Boolean(votedId) || isPending}
              onClick={() => handleVote(opt.id)}
              className="w-full border p-4 text-left transition hover:opacity-90 disabled:cursor-default"
              style={{
                backgroundColor: "var(--card)",
                borderColor: isSelected ? "var(--primary)" : "var(--border)",
                borderRadius: "var(--radius)",
              }}
            >
              <div className="flex items-center justify-between text-sm font-semibold">
                <span>{opt.label}</span>
                <span className="font-mono text-xs opacity-75">
                  {opt.votes} votes ({pct}%)
                </span>
              </div>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-zinc-800">
                <div
                  className="h-full transition-all"
                  style={{
                    width: `${pct}%`,
                    backgroundColor: isSelected ? "var(--primary)" : "var(--accent)",
                  }}
                />
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
