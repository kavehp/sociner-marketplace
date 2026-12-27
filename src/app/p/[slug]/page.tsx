import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getPuckPageBySlug } from "@/modules/config-engine/loader";
import { PuckRenderer } from "@/modules/studio/PuckRenderer";

async function DynamicPuckContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const page = await getPuckPageBySlug(`/p/${slug}`);

  if (!page || !page.isPublished) {
    notFound();
  }

  return <PuckRenderer data={page.layoutData} />;
}

export default function DynamicPuckPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <main className="min-h-screen">
      <Suspense fallback={<div className="p-12 text-center text-sm opacity-70">Loading page...</div>}>
        <DynamicPuckContent params={params} />
      </Suspense>
    </main>
  );
}
