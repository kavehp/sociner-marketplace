import { Suspense } from "react";
import { getPuckPageBySlug } from "@/modules/config-engine/loader";
import { DEFAULT_PUCK_HOME_DATA } from "@/modules/config-engine/defaults";
import { StudioClient } from "./StudioClient";

export default async function AdminStudioPage() {
  const homePage = await getPuckPageBySlug("/");

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold">Visual Page Studio (@puckeditor/core)</h1>
        <p className="text-sm text-zinc-400">
          Drag, drop, and publish Sociner blocks to <code>/</code> or any <code>/p/[slug]</code> route.
        </p>
      </div>
      <Suspense fallback={<div className="p-8 text-sm text-zinc-400">Loading Visual Studio...</div>}>
        <StudioClient
          initialSlug={homePage?.slug ?? "/"}
          initialTitle={homePage?.title ?? "Sociner Home"}
          initialData={homePage?.layoutData ?? DEFAULT_PUCK_HOME_DATA}
        />
      </Suspense>
    </div>
  );
}
