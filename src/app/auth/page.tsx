import Link from "next/link";

export default function AuthPage() {
  return (
    <main className="min-h-screen flex items-center justify-center px-6">
      <div
        className="w-full max-w-md border p-8 space-y-4 text-center"
        style={{
          backgroundColor: "var(--card)",
          borderColor: "var(--border)",
          borderRadius: "var(--radius)",
        }}
      >
        <h1 className="text-2xl font-bold">Sign In to Sociner</h1>
        <p className="text-sm opacity-75">
          Connect your Supabase Auth or Web3 Wallet to participate in design bounties.
        </p>
        <Link
          href="/admin"
          className="inline-block px-5 py-2.5 text-sm font-semibold"
          style={{
            backgroundColor: "var(--primary)",
            color: "var(--primary-foreground)",
            borderRadius: "var(--radius)",
          }}
        >
          Continue to God-Mode Admin
        </Link>
      </div>
    </main>
  );
}
