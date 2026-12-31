import type { Metadata } from "next";
import { Space_Grotesk, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { getPlatformConfig } from "@/modules/config-engine/loader";
import { DEFAULT_DESIGN_TOKENS } from "@/modules/config-engine/defaults";
import {
  buildHtmlStyleVars,
  sanitizeCustomCss,
} from "@/modules/config-engine/css-generator";
import { AuthHashHandler } from "@/components/AuthHashHandler";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-heading",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-sans",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Sociner — Crypto-Powered Social & Design Contest Marketplace",
  description:
    "Launch trustless design bounties, discover top Web3 & brand designers, and settle split-pool prizes in USDT, ETH, BTC, TRON & BNB.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const config = await getPlatformConfig().catch(() => null);
  const tokens = config?.tokens ?? DEFAULT_DESIGN_TOKENS;
  const styleVars = buildHtmlStyleVars(tokens);
  const customCss = sanitizeCustomCss(tokens.customCss);

  return (
    <html
      lang="en"
      style={styleVars}
      className={`${spaceGrotesk.variable} ${inter.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body
        className="min-h-full flex flex-col antialiased"
        style={{
          backgroundColor: "var(--background)",
          color: "var(--foreground)",
          fontFamily: "var(--font-sans), system-ui, sans-serif",
        }}
      >
        {customCss && (
          <style
            id="sociner-custom-css"
            dangerouslySetInnerHTML={{ __html: customCss }}
          />
        )}
        <AuthHashHandler />
        {children}
      </body>
    </html>
  );
}
