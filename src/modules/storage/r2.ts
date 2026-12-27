import { S3Client, PutObjectCommand, GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

const accountId = process.env.R2_ACCOUNT_ID ?? "";
const accessKeyId = process.env.R2_ACCESS_KEY_ID ?? "";
const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY ?? "";

export const R2_PRIVATE_BUCKET = process.env.R2_PRIVATE_BUCKET ?? "sociner-private-sources";
export const R2_PUBLIC_BUCKET = process.env.R2_PUBLIC_BUCKET ?? "sociner-public-previews";

export const r2Client =
  accountId && accessKeyId && secretAccessKey
    ? new S3Client({
        region: "auto",
        endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
        credentials: {
          accessKeyId,
          secretAccessKey,
        },
      })
    : null;

export async function uploadToPrivateBucket(
  key: string,
  body: Buffer,
  contentType: string
) {
  if (!r2Client) return { ok: false, key, mock: true };
  await r2Client.send(
    new PutObjectCommand({
      Bucket: R2_PRIVATE_BUCKET,
      Key: key,
      Body: body,
      ContentType: contentType,
    })
  );
  return { ok: true, key, mock: false };
}

export async function uploadToPublicBucket(
  key: string,
  body: Buffer,
  contentType: string
) {
  if (!r2Client) return { ok: false, key, mock: true };
  await r2Client.send(
    new PutObjectCommand({
      Bucket: R2_PUBLIC_BUCKET,
      Key: key,
      Body: body,
      ContentType: contentType,
    })
  );
  return { ok: true, key, mock: false };
}

/**
 * Generates a 15-minute (900s) pre-signed GET URL for a private source file.
 */
export async function getPrivateSourceSignedUrl(
  key: string,
  expiresInSeconds = 900
): Promise<string> {
  if (!r2Client) {
    return `https://r2-mock.sociner.com/private/${encodeURIComponent(key)}?expires=${expiresInSeconds}`;
  }
  const command = new GetObjectCommand({
    Bucket: R2_PRIVATE_BUCKET,
    Key: key,
  });
  return getSignedUrl(r2Client, command, { expiresIn: expiresInSeconds });
}
