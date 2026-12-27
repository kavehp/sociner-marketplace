import { cookies } from "next/headers";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { polls } from "@/db/schema";
import { PollClient } from "./PollClient";

export default async function ShareablePollPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const cookieStore = await cookies();

  let pollData = {
    id: `demo-${slug}`,
    question: "Which finalist concept should win the 2,500 USDC ZK-Wallet Bounty?",
    options: [
      { id: "opt-1", label: "Concept A — Neon Brutalist Shield", votes: 42 },
      { id: "opt-2", label: "Concept B — Minimalist Orbit Glyph", votes: 68 },
      { id: "opt-3", label: "Concept C — Liquid Glass Monogram", votes: 29 },
    ],
  };

  if (db) {
    try {
      const [row] = await db
        .select()
        .from(polls)
        .where(eq(polls.slug, slug))
        .limit(1);
      if (row) {
        pollData = {
          id: row.id,
          question: row.question,
          options: row.options,
        };
      }
    } catch {
      // fallback to demo
    }
  }

  const alreadyVotedOptionId =
    cookieStore.get(`sociner_voted_${pollData.id}`)?.value ?? null;

  return (
    <PollClient
      pollId={pollData.id}
      question={pollData.question}
      initialOptions={pollData.options}
      alreadyVotedOptionId={alreadyVotedOptionId}
    />
  );
}
