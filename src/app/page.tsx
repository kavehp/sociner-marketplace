import { getPuckPageBySlug } from "@/modules/config-engine/loader";
import { DEFAULT_PUCK_HOME_DATA } from "@/modules/config-engine/defaults";
import { PuckRenderer } from "@/modules/studio/PuckRenderer";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

export default async function HomePage() {
  const page = await getPuckPageBySlug("/");

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <main className="flex-1">
        <PuckRenderer data={page?.layoutData ?? DEFAULT_PUCK_HOME_DATA} />
      </main>
      <SiteFooter />
    </div>
  );
}
