import Link from "next/link";
import { getNavigationMenus, getPuckPageBySlug } from "@/modules/config-engine/loader";
import { DEFAULT_PUCK_HOME_DATA } from "@/modules/config-engine/defaults";
import { PuckRenderer } from "@/modules/studio/PuckRenderer";

export default async function HomePage() {
  const [page, menus] = await Promise.all([
    getPuckPageBySlug("/"),
    getNavigationMenus(),
  ]);

  const headerMenu = menus.find((m) => m.location === "HEADER");
  const footerMenu = menus.find((m) => m.location === "FOOTER");

  return (
    <div className="min-h-screen flex flex-col">
      <header
        className="sticky top-0 z-40 border-b backdrop-blur-md"
        style={{ borderColor: "var(--border)", backgroundColor: "color-mix(in srgb, var(--background) 85%, transparent)" }}
      >
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <Link href="/" className="text-xl font-extrabold tracking-tight">
            SOCINER
          </Link>
          <nav className="flex items-center gap-6 text-sm font-medium">
            {(headerMenu?.items ?? []).map((item) => (
              <Link
                key={item.id}
                href={item.href}
                className="opacity-80 transition hover:opacity-100"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      </header>

      <main className="flex-1">
        <PuckRenderer data={page?.layoutData ?? DEFAULT_PUCK_HOME_DATA} />
      </main>

      <footer className="border-t py-8 px-6" style={{ borderColor: "var(--border)" }}>
        <div className="mx-auto flex max-w-6xl items-center justify-between text-xs opacity-70">
          <span>© {new Date().getFullYear()} Sociner (sociner.com)</span>
          <div className="flex gap-4">
            {(footerMenu?.items ?? []).map((item) => (
              <Link key={item.id} href={item.href} className="hover:underline">
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}
