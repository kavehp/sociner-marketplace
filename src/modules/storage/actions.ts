"use server";

import { eq } from "drizzle-orm";
import { db } from "@/db";
import { contests, submissions } from "@/db/schema";
import { getAdminSession } from "@/modules/admin-control/auth";
import { getPlatformRules } from "@/modules/config-engine/loader";
import {
  uploadToPrivateBucket,
  uploadToPublicBucket,
  getPrivateSourceSignedUrl,
} from "./r2";
import { createWatermarkedPreview, sanitizeSvg } from "./watermark";

export async function submitDesignEntryAction(formData: FormData) {
  const session = await getAdminSession();
  if (!session.userId) {
    return { ok: false, error: "Unauthorized: please sign in first." };
  }
  const contestId = String(formData.get("contestId") ?? "");
  const title = String(formData.get("title") ?? "Untitled Entry");
  const description = String(formData.get("description") ?? "");
  const previewFile = formData.get("previewFile") as File | null;
  const sourceFile = formData.get("sourceFile") as File | null;

  if (!contestId || !previewFile || !sourceFile) {
    return { ok: false, error: "contestId, previewFile, and sourceFile are required." };
  }

  const rules = await getPlatformRules();
  const wmText = rules.watermarkConfig?.text ?? "SOCINER PREVIEW";

  const previewBuf = Buffer.from(await previewFile.arrayBuffer());
  const watermarkedBuf = await createWatermarkedPreview(previewBuf, wmText);

  let sourceBuf: Buffer = Buffer.from(await sourceFile.arrayBuffer());
  const ext = sourceFile.name.split(".").pop()?.toLowerCase() ?? "zip";
  if (ext === "svg") {
    const cleaned = sanitizeSvg(sourceBuf.toString("utf-8"));
    sourceBuf = Buffer.from(cleaned, "utf-8");
  }

  const timestamp = Date.now();
  const publicPreviewKey = `previews/${contestId}/${session.userId}-${timestamp}.webp`;
  const privateSourceKey = `sources/${contestId}/${session.userId}-${timestamp}.${ext}`;

  await Promise.all([
    uploadToPublicBucket(publicPreviewKey, watermarkedBuf, "image/webp"),
    uploadToPrivateBucket(
      privateSourceKey,
      sourceBuf,
      sourceFile.type || "application/octet-stream"
    ),
  ]);

  if (db) {
    await db.insert(submissions).values({
      contestId,
      designerId: session.userId,
      title,
      description,
      publicPreviewKey,
      privateSourceKey,
      fileExtension: `.${ext}`,
    });
  }

  return { ok: true, publicPreviewKey };
}

/**
 * Generates a 15-minute Signed URL for the private source file ONLY when:
 * 1. contest.status === "COMPLETED"
 * 2. requester is the contest Client (contest.clientId === session.userId)
 */
export async function getWinnerSourceSignedUrlAction(submissionId: string) {
  const session = await getAdminSession();
  if (!db) return { ok: false, error: "DATABASE_URL not configured" };

  const [sub] = await db
    .select()
    .from(submissions)
    .where(eq(submissions.id, submissionId))
    .limit(1);

  if (!sub) return { ok: false, error: "Submission not found" };

  const [contest] = await db
    .select()
    .from(contests)
    .where(eq(contests.id, sub.contestId))
    .limit(1);

  if (!contest) return { ok: false, error: "Contest not found" };
  if (contest.status !== "COMPLETED") {
    return {
      ok: false,
      error: "Source files are locked until the contest is COMPLETED.",
    };
  }
  if (contest.clientId !== session.userId) {
    return {
      ok: false,
      error: "Forbidden: only the contest Client can download winner source files.",
    };
  }

  const signedUrl = await getPrivateSourceSignedUrl(sub.privateSourceKey, 900);
  return { ok: true, signedUrl, expiresInSeconds: 900 };
}
