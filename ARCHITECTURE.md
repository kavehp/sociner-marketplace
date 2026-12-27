# Sociner — System Architecture & Caching Strategy

**Sociner** (`sociner.com`) is an ultra-lightweight, 100% crypto-powered Social + Design Contest marketplace engineered around **God-Mode Runtime Control**: the Super Admin can mutate the UI design system, page layouts, navigation, feature flags, category schemas, and business rules at runtime without touching code or redeploying, while maintaining near-zero latency.

---

## 1. Core Architectural Principles

1. **Modular Monolith (`src/modules/`)**:
   All domain logic is strictly encapsulated under `src/modules/` with clear boundaries:
   - `config-engine/`: Typed cached config loader (`getPlatformConfig()`), `revalidateTag` helpers, Live Design Tokens CSS generator.
   - `studio/`: `@puckeditor/core` visual builder config & custom Sociner React blocks.
   - `admin-control/`: Super Admin God-Mode panel, RBAC matrix, Audit Logs, User Impersonation, Telegram/Webhook Event Bus.
   - `contests/`: Design contest lifecycle, briefs, submissions, judging, split-pool payouts.
   - `social/`: Social feed posts, polls, comments, likes, designer profiles.
   - `storage/`: Cloudflare R2 presigned URLs, private source files, public watermarked previews via `sharp`.
   - `crypto-escrow/`: Modular Dual Escrow (`wagmi`/`viem` L2 Smart Contract + Exchange Crypto Deposit Webhooks).

2. **Database & Auth**:
   - **Supabase (PostgreSQL + Auth + RLS)** accessed via **Drizzle ORM** (`src/db/schema.ts`).
   - Row-Level Security (RLS) enforces tenant/user isolation at the Postgres layer, while Super Admin mutations use a privileged server-side service role verified by the RBAC matrix + Audit Log middleware.

---

## 2. Caching & Revalidation Strategy (Near-Zero Latency)

Because `design_tokens`, `puck_pages`, `navigation_menus`, `categories_schema`, `platform_rules`, `crypto_networks`, and `feature_flags` live in PostgreSQL, querying Postgres on every request would introduce unacceptable latency and connection pressure.

We solve this with **Next.js Server-Side Data Cache (`unstable_cache`) + Granular Tag Invalidation (`revalidateTag`)**:

### 2.1 Cache Tag Taxonomy

| Cache Tag | Backing Tables | Consumers |
| :--- | :--- | :--- |
| `config:design-tokens` | `design_tokens` | Root Layout (`<style id="sociner-tokens">`) |
| `config:navigation` | `navigation_menus` | Header, Footer, Announcement Bar |
| `config:platform-rules` | `platform_rules` | Contest creation, Escrow, Watermark, Rate-limiter, Maintenance middleware |
| `config:categories` | `categories_schema` | Contest wizard, Marketplace filters, Brief validator |
| `config:crypto-networks` | `crypto_networks` | Wallet connect, Escrow deposit/payout |
| `config:feature-flags` | `feature_flags` | Server Components, API routes, Feature Gate helper |
| `config:rbac` | `roles_permissions` | Admin middleware & RBAC guard |
| `puck:page:<slug>` | `puck_pages` | Dynamic Puck page renderer (`/[[...slug]]`) |
| `config:all` | *All config tables* | Nuclear cache-busting tag for Super Admin "Purge All Cache" |

### 2.2 Read Path (`getPlatformConfig()`)

```ts
// Conceptual flow in src/modules/config-engine/loader.ts
export const getPlatformConfig = unstable_cache(
  async () => {
    // Parallel Drizzle queries for active design_tokens, platform_rules,
    // navigation_menus, feature_flags, crypto_networks, categories_schema
    return { tokens, rules, menus, flags, networks, categories };
  },
  ["platform-config-v1"],
  {
    tags: [
      "config:all",
      "config:design-tokens",
      "config:navigation",
      "config:platform-rules",
      "config:categories",
      "config:crypto-networks",
      "config:feature-flags",
    ],
    revalidate: 3600, // Fallback safety TTL (1 hour); primary invalidation is instant via revalidateTag
  }
);
```

- **Latency**: In production (Vercel / Node.js Data Cache), `unstable_cache` serves serialized JSON from memory/edge cache in **< 1–3 ms** with **zero** Postgres round-trips on cache hit.
- **Individual Granular Loaders**: Each domain also exposes its own tagged loader (e.g., `getDesignTokens()`, `getFeatureFlags()`, `getPuckPage(slug)`) so mutating a navigation menu does not force re-fetching `categories_schema`.

### 2.3 Write Path & Instant Invalidation

Every Super Admin mutation in `src/modules/admin-control/` follows a strict 3-step transactional pattern:
1. **Authorize & Validate**: Verify Super Admin / RBAC permission + Zod schema validation.
2. **Persist & Audit**: Write the change to PostgreSQL via Drizzle and append an immutable record to `audit_logs` (capturing `actorId`, `action`, `targetTable`, `beforeState`, `afterState`, `ipAddress`).
3. **Instant Revalidation & Event Dispatch**:
   - Call `revalidateTag(specificTag)` (and `revalidatePath` for Puck pages if needed).
   - Dispatch async webhook events (e.g. Telegram Bot alert) via `webhook_subscriptions` without blocking the HTTP response.

---

## 3. Live Design Tokens CSS Generator

To allow the Super Admin to change colors, typography, border-radius, card styles, grid density, and custom CSS at runtime without rebuilding Tailwind:
1. `src/modules/config-engine/css-generator.ts` reads the active `design_tokens` row from `getDesignTokens()`.
2. It compiles CSS custom properties (`--sociner-primary`, `--sociner-bg`, `--sociner-radius`, `--sociner-font-sans`, etc.) plus any sanitized `customCss` into a deterministic CSS string.
3. The Root Layout (`src/app/layout.tsx`) injects `<style id="sociner-live-tokens" dangerouslySetInnerHTML={{ __html: css }} />` on SSR.
4. Tailwind CSS (`globals.css` / `tailwind.config.ts`) maps utility classes (`bg-primary`, `rounded-card`, `font-sans`) directly to these CSS variables.

---

## 4. Visual Page Builder (`@puckeditor/core`)

- Embedded at `/admin/studio`.
- Uses custom Sociner React blocks (Hero, Contest Grid, Live Crypto Pool Ticker, Social Feed Preview, Poll Widget, CTA Banner) defined in `src/modules/studio/`.
- Saves Puck JSON layout + SEO metadata into `puck_pages`.
- Publishing a page triggers `revalidateTag('puck:page:' + slug)` for instant edge/SSR updates.

---

## 5. Dual Crypto Escrow & Storage Security

- **Dual Escrow**:
  - **On-Chain L2 (`wagmi`/`viem`)**: Smart contract escrow for trustless contest prize locking and split-pool payouts.
  - **Exchange Deposit Webhooks**: Verified HMAC-signed webhooks for CEX/fiat-onramp crypto deposits, reconciled in `crypto_transactions`.
- **Cloudflare R2 + `sharp`**:
  - Designers upload high-res source files (`.ai`, `.psd`, `.fig`, `.svg`, `.zip`) to a **private R2 bucket**.
  - A server-side worker/route uses `sharp` to generate **public watermarked previews** (using `platform_rules.watermarkConfig`) stored in a public R2 bucket/CDN.
  - Private source files are only released via short-lived presigned URLs after contest winner selection & escrow release.
