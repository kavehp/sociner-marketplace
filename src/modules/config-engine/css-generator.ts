import type React from "react";
import type { DesignTokensConfig } from "./defaults";

/**
 * Converts active design_tokens into inline CSS custom properties
 * injected directly onto <html style={...}> for zero-flicker SSR.
 */
export function buildHtmlStyleVars(tokens: DesignTokensConfig): React.CSSProperties {
  const { colorPalette, typography, borderRadius, cardStyle, gridDensity } = tokens;

  return {
    "--primary": colorPalette.primary,
    "--primary-foreground": colorPalette.primaryForeground,
    "--secondary": colorPalette.secondary,
    "--background": colorPalette.background,
    "--foreground": colorPalette.foreground,
    "--card": colorPalette.card,
    "--card-foreground": colorPalette.cardForeground,
    "--border": colorPalette.border,
    "--accent": colorPalette.accent,
    "--destructive": colorPalette.destructive,
    "--radius": borderRadius,
    "--font-sans": typography.fontSans,
    "--font-heading": typography.fontHeading,
    "--font-mono": typography.fontMono,
    "--base-font-size": `${typography.baseSizePx}px`,
    "--heading-scale": String(typography.headingScale),
    "--sociner-card-style": cardStyle,
    "--sociner-grid-density": gridDensity,
  } as React.CSSProperties;
}

/**
 * Strips potentially dangerous CSS constructs before injecting custom CSS.
 */
export function sanitizeCustomCss(rawCss: string): string {
  if (!rawCss) return "";
  return rawCss
    .replace(/<\/?style[^>]*>/gi, "")
    .replace(/<\/?script[^>]*>/gi, "")
    .replace(/@import\b[^;]*;?/gi, "")
    .replace(/expression\s*\(/gi, "/* blocked */(")
    .replace(/javascript\s*:/gi, "/* blocked */:")
    .trim();
}
