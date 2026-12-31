export interface DesignTokensConfig {
  id: string;
  name: string;
  isActive: boolean;
  colorPalette: {
    primary: string;
    primaryForeground: string;
    secondary: string;
    background: string;
    foreground: string;
    card: string;
    cardForeground: string;
    border: string;
    accent: string;
    destructive: string;
  };
  typography: {
    fontSans: string;
    fontHeading: string;
    fontMono: string;
    baseSizePx: number;
    headingScale: number;
  };
  borderRadius: string;
  cardStyle: string;
  gridDensity: string;
  themePreset: string;
  customCss: string;
}

export const DEFAULT_DESIGN_TOKENS: DesignTokensConfig = {
  id: "00000000-0000-0000-0000-000000000001",
  name: "Quiet Obsidian",
  isActive: true,
  colorPalette: {
    primary: "#10B981",
    primaryForeground: "#09090B",
    secondary: "#18181B",
    background: "#09090B",
    foreground: "#FAFAFA",
    card: "#111114",
    cardForeground: "#FAFAFA",
    border: "#27272A",
    accent: "#10B981",
    destructive: "#EF4444",
  },
  typography: {
    fontSans: "Inter, system-ui, sans-serif",
    fontHeading: "Space Grotesk, system-ui, sans-serif",
    fontMono: "JetBrains Mono, monospace",
    baseSizePx: 16,
    headingScale: 1.25,
  },
  borderRadius: "0.375rem",
  cardStyle: "bordered",
  gridDensity: "comfortable",
  themePreset: "dark",
  customCss: "",
};

export const GALLERY_WHITE_TOKENS: DesignTokensConfig = {
  id: "00000000-0000-0000-0000-000000000003",
  name: "Gallery White",
  isActive: false,
  colorPalette: {
    primary: "#10B981",
    primaryForeground: "#09090B",
    secondary: "#F4F4F5",
    background: "#FAFAFA",
    foreground: "#09090B",
    card: "#FFFFFF",
    cardForeground: "#09090B",
    border: "#E4E4E7",
    accent: "#10B981",
    destructive: "#EF4444",
  },
  typography: {
    fontSans: "Inter, system-ui, sans-serif",
    fontHeading: "Space Grotesk, system-ui, sans-serif",
    fontMono: "JetBrains Mono, monospace",
    baseSizePx: 16,
    headingScale: 1.25,
  },
  borderRadius: "0.375rem",
  cardStyle: "bordered",
  gridDensity: "comfortable",
  themePreset: "light",
  customCss: "",
};

export const DEFAULT_PLATFORM_RULES = {
  id: "00000000-0000-0000-0000-000000000002",
  singletonKey: "DEFAULT",
  tieredCommissions: [
    { minPrizeUsd: 0, maxPrizeUsd: 500, feePercent: 12 },
    { minPrizeUsd: 500, maxPrizeUsd: 2500, feePercent: 10 },
    { minPrizeUsd: 2500, maxPrizeUsd: null, feePercent: 8 },
  ],
  splitPoolDefaults: {
    firstPlacePercent: 70,
    secondPlacePercent: 20,
    thirdPlacePercent: 10,
  },
  autoEscrowTimeoutHours: 168,
  watermarkConfig: {
    enabled: true,
    text: "SOCINER.COM PREVIEW",
    opacity: 0.35,
    tile: true,
  },
  rateLimits: {
    submissionsPerContestPerUser: 5,
    postsPerHour: 20,
    apiRequestsPerMinute: 120,
  },
  maintenanceMode: false,
  maintenanceMessage: "Sociner is undergoing scheduled upgrades. Back shortly.",
};

export const DEFAULT_NAVIGATION_MENUS = [
  {
    id: "00000000-0000-0000-0000-000000000010",
    location: "HEADER" as const,
    isActive: true,
    items: [
      { id: "nav-1", label: "Contests", href: "/p/contests" },
      { id: "nav-2", label: "Social Feed", href: "/p/feed" },
      { id: "nav-3", label: "Escrow", href: "/p/escrow" },
      { id: "nav-4", label: "Admin", href: "/admin", badge: "GOD" },
    ],
    announcementText: null,
    announcementHref: null,
  },
  {
    id: "00000000-0000-0000-0000-000000000011",
    location: "FOOTER" as const,
    isActive: true,
    items: [
      { id: "foot-1", label: "Terms", href: "/p/terms" },
      { id: "foot-2", label: "Privacy", href: "/p/privacy" },
      { id: "foot-3", label: "Smart Contracts", href: "/p/escrow" },
    ],
    announcementText: null,
    announcementHref: null,
  },
];

export const DEFAULT_PUCK_HOME_DATA = {
  root: { props: { title: "Sociner — Crypto-Powered Design Contests" } },
  content: [
    {
      type: "HeroSection",
      props: {
        id: "hero-1",
        badge: "100% ON-CHAIN & CEX ESCROW",
        title: "Design Contests Powered by Instant Crypto Escrow",
        subtitle:
          "Launch trustless design bounties, discover top Web3 & brand designers, and settle split-pool prizes in USDT, ETH, BTC, TRON & BNB.",
        primaryCtaLabel: "Launch a Contest",
        primaryCtaHref: "/contests/new",
        secondaryCtaLabel: "Explore Active Pools",
        secondaryCtaHref: "#contests",
      },
    },
    {
      type: "StatsBanner",
      props: {
        id: "stats-1",
        stat1Label: "Total Prize Pool Locked",
        stat1Value: "$1,420,500",
        stat2Label: "Active Design Contests",
        stat2Value: "48",
        stat3Label: "Verified Designers",
        stat3Value: "12,800+",
        stat4Label: "Avg. Escrow Settlement",
        stat4Value: "< 12s",
      },
    },
    {
      type: "ActiveContestsGrid",
      props: {
        id: "contests-1",
        heading: "Live Crypto Design Contests",
        subheading: "Guaranteed prize pools locked in L2 smart contracts.",
        limit: 3,
      },
    },
    {
      type: "HowCryptoEscrowWorks",
      props: {
        id: "escrow-1",
        heading: "Dual Crypto Escrow Architecture",
        step1Title: "1. Lock Prize Pool",
        step1Desc: "Fund via Base/Arbitrum smart contract or verified Exchange deposit.",
        step2Title: "2. Watermarked Submissions",
        step2Desc: "Designers upload raw sources to private R2; clients review watermarked previews.",
        step3Title: "3. Instant Split-Pool Payout",
        step3Desc: "Select winners to release escrow automatically and unlock source files.",
      },
    },
    {
      type: "SocialFeedMasonry",
      props: {
        id: "social-1",
        heading: "Community Pulse & Design Polls",
        subheading: "Vote on WIP concepts and follow top creators.",
      },
    },
    {
      type: "RichCTA",
      props: {
        id: "cta-1",
        title: "Ready to run your next design bounty?",
        description: "Customize every pixel of this marketplace from the God-Mode Admin Studio.",
        buttonLabel: "Open God-Mode Admin",
        buttonHref: "/admin",
      },
    },
  ],
};
