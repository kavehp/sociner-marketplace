import { notFound } from "next/navigation";
import { getPuckPageBySlug } from "@/modules/config-engine/loader";
import { PuckRenderer } from "@/modules/studio/PuckRenderer";

export default async function DynamicPuckPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const page = await getPuckPageBySlug(`/p/${slug}`);

  if (!page || !page.isPublished) {
    notFound();
  }

  return (
    <main className="min-h-screen">
      <PuckRenderer data={page.layoutData} />
    </main>
  );
}
