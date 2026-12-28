export default async function DesignerProfilePage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;

  return (
    <div className="mx-auto max-w-4xl px-6 py-12 space-y-6">
      <div
        className="border p-8"
        style={{
          backgroundColor: "var(--card)",
          borderColor: "var(--border)",
          borderRadius: "var(--radius)",
        }}
      >
        <h1 className="text-3xl font-bold">@{username}</h1>
        <p className="mt-2 text-sm opacity-75">
          Verified Sociner Designer · Web3 Brand &amp; UI Specialist
        </p>
      </div>
    </div>
  );
}
