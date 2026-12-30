"use server";

import { cookies } from "next/headers";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { polls, socialPosts, submissions } from "@/db/schema";
import { getAdminSession } from "@/modules/admin-control/auth";

export async function castPollVoteAction(pollId: string, optionId: string) {
  const cookieStore = await cookies();
  const voteCookieKey = `sociner_voted_${pollId}`;

  if (cookieStore.get(voteCookieKey)) {
    return { ok: false, error: "You have already voted in this poll." };
  }

  const isUuid =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      pollId
    );

  if (db && isUuid) {
    const [poll] = await db
      .select()
      .from(polls)
      .where(eq(polls.id, pollId))
      .limit(1);

    if (!poll) return { ok: false, error: "Poll not found." };

    const updatedOptions = poll.options.map((opt) =>
      opt.id === optionId ? { ...opt, votes: opt.votes + 1 } : opt
    );

    await db
      .update(polls)
      .set({ options: updatedOptions })
      .where(eq(polls.id, poll.id));
  }

  cookieStore.set(voteCookieKey, optionId, {
    httpOnly: true,
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 30,
    path: "/",
  });

  return { ok: true };
}

export async function publishToExploreAction(input: {
  submissionId: string;
  title: string;
  previewUrl: string;
  mode: "PORTFOLIO" | "STORE";
  priceUsdc?: string;
}) {
  const session = await getAdminSession();
  if (!session.userId) {
    return { ok: false, error: "Unauthorized: please sign in first." };
  }
  const content =
    input.mode === "STORE"
      ? `[READY-MADE STORE • ${input.priceUsdc ?? "150"} USDT] ${input.title}`
      : `[PORTFOLIO] ${input.title}`;

  if (db) {
    const [sub] = await db
      .select()
      .from(submissions)
      .where(eq(submissions.id, input.submissionId))
      .limit(1);

    if (sub && sub.designerId !== session.userId && session.role !== "SUPER_ADMIN") {
      return { ok: false, error: "Forbidden: not your submission." };
    }

    await db.insert(socialPosts).values({
      authorId: session.userId,
      contestId: sub?.contestId ?? null,
      content,
      mediaUrls: [input.previewUrl],
    });
  }

  return { ok: true, mode: input.mode };
}
