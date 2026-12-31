import type React from "react";
import type { DesignTokensConfig } from "./defaults";

/**
 * Converts active design_tokens into inline CSS custom properties
 * injected directly onto <html style={...}> for zero-flicker SSR.
 * Avoids overwriting next/font/google CSS variables (--font-sans, --font-heading, --font-mono)
 * unless a custom font family override is explicitly provided.
 */
export function buildHtmlStyleVars(tokens: DesignTokensConfig): React.CSSProperties {
  const { colorPalette, typography, borderRadius, cardStyle, gridDensity, themePreset } = tokens;

  const isLight = themePreset === "light";
  const mutedForeground = isLight ? "#71717A" : "#A1A1AA";

  const vars: Record<string, string> = {
    "--primary": colorPalette.primary,
    "--primary-foreground": colorPalette.primaryForeground,
    "--secondary": colorPalette.secondary,
    "--background": colorPalette.background,
    "--foreground": colorPalette.foreground,
    "--card": colorPalette.card,
    "--card-foreground": colorPalette.cardForeground,
    "--border": colorPalette.border,
    "--muted-foreground": mutedForeground,
    "--accent": colorPalette.accent,
    "--destructive": colorPalette.destructive,
    "--radius": borderRadius,
    "--base-font-size": `${typography.baseSizePx}px`,
    "--heading-scale": String(typography.headingScale),
    "--sociner-card-style": cardStyle,
    "--sociner-grid-density": gridDensity,
  };

  if (typography.fontSans && !typography.fontSans.startsWith("Inter")) {
    vars["--font-sans"] = typography.fontSans;
  }
  if (typography.fontHeading && !typography.fontHeading.startsWith("Space Grotesk")) {
    vars["--font-heading"] = typography.fontHeading;
  }
  if (typography.fontMono && !typography.fontMono.startsWith("JetBrains Mono")) {
    vars["--font-mono"] = typography.fontMono;
  }

  return vars as React.CSSProperties;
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
