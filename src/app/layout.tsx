import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { getActiveDesignTokens } from "@/modules/config-engine/loader";
import {
  buildHtmlStyleVars,
  sanitizeCustomCss,
} from "@/modules/config-engine/css-generator";
import { AuthHashHandler } from "@/components/AuthHashHandler";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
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
  const tokens = await getActiveDesignTokens();
  const styleVars = buildHtmlStyleVars(tokens);
  const customCss = sanitizeCustomCss(tokens.customCss);

  return (
    <html
      lang="en"
      style={styleVars}
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body
        className="min-h-full flex flex-col"
        style={{
          backgroundColor: "var(--background)",
          color: "var(--foreground)",
          fontFamily: "var(--font-sans)",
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
