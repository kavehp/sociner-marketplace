import { and, desc, eq, ne, or } from "drizzle-orm";
import { db } from "@/db";
import { contests, submissions } from "@/db/schema";

export interface PublicSubmissionItem {
  id: string;
  contestId: string;
  designerId: string;
  title: string;
  description: string;
  publicPreviewKey: string;
  fileExtension: string;
  status: "SUBMITTED" | "SHORTLISTED" | "WINNER" | "RUNNER_UP" | "ELIMINATED";
  rank: number | null;
  likesCount: number;
  createdAt: Date;
}

/**
 * Role-based Submission Visibility Guard:
 * - Guest (viewerUserId === null): returns [] (prevents unauthenticated scraping; must sign in).
 * - Super Admin (isSuperAdmin === true): sees ALL submissions (including Blind & ELIMINATED).
 * - Contest Host (contest.clientId === viewerUserId): sees all non-ELIMINATED submissions (even in Blind Mode).
 * - Designer:
 *   - If contest.isBlind && contest.status !== "COMPLETED": sees ONLY their own submissions.
 *   - Otherwise: sees all non-ELIMINATED submissions + their own ELIMINATED submissions.
 * Note: Never selects `privateSourceKey` to prevent leaking private R2 keys.
 */
export async function getContestSubmissions(
  contestId: string,
  viewerUserId: string | null,
  isSuperAdmin = false
): Promise<PublicSubmissionItem[]> {
  if (!db) return [];
  if (!viewerUserId && !isSuperAdmin) return [];

  const [contest] = await db
    .select()
    .from(contests)
    .where(eq(contests.id, contestId))
    .limit(1);

  if (!contest) return [];

  const baseSelect = {
    id: submissions.id,
    contestId: submissions.contestId,
    designerId: submissions.designerId,
    title: submissions.title,
    description: submissions.description,
    publicPreviewKey: submissions.publicPreviewKey,
    fileExtension: submissions.fileExtension,
    status: submissions.status,
    rank: submissions.rank,
    likesCount: submissions.likesCount,
    createdAt: submissions.createdAt,
  };

  if (isSuperAdmin) {
    return db
      .select(baseSelect)
      .from(submissions)
      .where(eq(submissions.contestId, contestId))
      .orderBy(desc(submissions.createdAt));
  }

  const isClient = viewerUserId !== null && contest.clientId === viewerUserId;
  const isCompleted = contest.status === "COMPLETED";

  // Blind Mode: designers only see their own submissions until COMPLETED
  if (contest.isBlind && !isCompleted && !isClient) {
    return db
      .select(baseSelect)
      .from(submissions)
      .where(
        and(
          eq(submissions.contestId, contestId),
          eq(submissions.designerId, viewerUserId!)
        )
      )
      .orderBy(desc(submissions.createdAt));
  }

  // Open Contest or Contest Host: hide ELIMINATED entries from other users
  return db
    .select(baseSelect)
    .from(submissions)
    .where(
      and(
        eq(submissions.contestId, contestId),
        or(
          ne(submissions.status, "ELIMINATED"),
          eq(submissions.designerId, viewerUserId!)
        )
      )
    )
    .orderBy(desc(submissions.createdAt));
}
