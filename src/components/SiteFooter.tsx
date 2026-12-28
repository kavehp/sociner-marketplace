import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="border-t py-8 px-4 sm:px-6" style={{ borderColor: "var(--border)" }}>
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 text-xs opacity-70">
        <span>© 2026 Sociner (sociner.com)</span>
        <div className="flex flex-wrap gap-4">
          <Link href="/contests" className="hover:underline">
            Contests
          </Link>
          <Link href="/explore" className="hover:underline">
            Explore
          </Link>
          <Link href="/store" className="hover:underline">
            Store
          </Link>
          <Link href="/poll/demo" className="hover:underline">
            Live Poll
          </Link>
        </div>
      </div>
    </footer>
  );
}
