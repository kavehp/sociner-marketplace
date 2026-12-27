import sharp from "sharp";

/**
 * Strips <script> tags, inline event handlers (on*=), and javascript: URIs from SVG uploads.
 */
export function sanitizeSvg(svgContent: string): string {
  return svgContent
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "")
    .replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/javascript\s*:/gi, "blocked:");
}

/**
 * Resizes preview image and composites a subtle diagonal "SOCINER PREVIEW" watermark.
 */
export async function createWatermarkedPreview(
  imageBuffer: Buffer,
  watermarkText = "SOCINER PREVIEW"
): Promise<Buffer> {
  const image = sharp(imageBuffer).resize({
    width: 1600,
    withoutEnlargement: true,
  });

  const metadata = await image.metadata();
  const width = metadata.width ?? 1200;
  const height = metadata.height ?? 900;

  const svgOverlay = `
    <svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <pattern id="wm" width="320" height="220" patternUnits="userSpaceOnUse" patternTransform="rotate(-30)">
          <text x="10" y="110" fill="rgba(255,255,255,0.22)" font-family="Arial, sans-serif" font-size="22" font-weight="bold" letter-spacing="3">
            ${watermarkText}
          </text>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#wm)" />
    </svg>
  `;

  return image
    .composite([{ input: Buffer.from(svgOverlay), top: 0, left: 0 }])
    .webp({ quality: 86 })
    .toBuffer();
}
