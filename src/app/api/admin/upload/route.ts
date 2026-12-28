import { NextRequest, NextResponse } from "next/server";
import sharp from "sharp";
import { requirePermission } from "@/modules/admin-control/auth";
import { uploadToPublicBucket } from "@/modules/storage/r2";

export async function POST(req: NextRequest) {
  try {
    await requirePermission("studio:write");
  } catch {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const formData = await req.formData();
  const file = formData.get("file") as File | null;
  if (!file) {
    return NextResponse.json({ error: "No file provided" }, { status: 400 });
  }

  const rawBuffer = Buffer.from(await file.arrayBuffer());
  const optimizedBuffer = await sharp(rawBuffer)
    .resize({ width: 1920, withoutEnlargement: true })
    .webp({ quality: 88 })
    .toBuffer();

  const key = `studio/${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.-]/g, "_")}.webp`;
  const r2Res = await uploadToPublicBucket(key, optimizedBuffer, "image/webp");

  if (r2Res.ok && process.env.NEXT_PUBLIC_R2_PUBLIC_URL) {
    const base = process.env.NEXT_PUBLIC_R2_PUBLIC_URL.replace(/\/$/, "");
    return NextResponse.json({ ok: true, url: `${base}/${key}`, storage: "r2" });
  }

  // Fallback to base64 data URL when R2 is not yet configured
  const dataUrl = `data:image/webp;base64,${optimizedBuffer.toString("base64")}`;
  return NextResponse.json({ ok: true, url: dataUrl, storage: "inline" });
}
