import { and, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { contests, submissions } from "@/db/schema";

/**
 * Fetches submissions for a contest with strict Blind Contest Enforcement:
 * If contest.isBlind === true and contest is not COMPLETED,
 * designers only see their own submissions (clients see all).
 */
export async function getContestSubmissions(
  contestId: string,
  viewerUserId: string | null
) {
  if (!db) return [];

  const [contest] = await db
    .select()
    .from(contests)
    .where(eq(contests.id, contestId))
    .limit(1);

  if (!contest) return [];

  const isClient = viewerUserId !== null && contest.clientId === viewerUserId;
  const isCompleted = contest.status === "COMPLETED";

  if (contest.isBlind && !isCompleted && !isClient) {
    if (!viewerUserId) return [];
    return db
      .select()
      .from(submissions)
      .where(
        and(
          eq(submissions.contestId, contestId),
          eq(submissions.designerId, viewerUserId)
        )
      )
      .orderBy(desc(submissions.createdAt));
  }

  return db
    .select()
    .from(submissions)
    .where(eq(submissions.contestId, contestId))
    .orderBy(desc(submissions.createdAt));
}
