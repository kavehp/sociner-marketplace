import { Suspense } from "react";
import { redirect } from "next/navigation";
import {
  getCategoriesSchema,
  getPlatformRules,
} from "@/modules/config-engine/loader";
import { getAdminSession } from "@/modules/admin-control/auth";
import { ContestWizardClient } from "./ContestWizardClient";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

export const dynamic = "force-dynamic";

async function WizardContent() {
  const session = await getAdminSession();
  if (!session.userId) {
    redirect("/auth");
  }

  const [categories, rules] = await Promise.all([
    getCategoriesSchema(),
    getPlatformRules(),
  ]);

  return (
    <ContestWizardClient
      categories={categories}
      defaultSplit={rules.splitPoolDefaults}
    />
  );
}

export default function NewContestPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <main className="flex-1">
        <Suspense fallback={<div className="p-12 text-center text-sm opacity-70">Loading Contest Wizard...</div>}>
          <WizardContent />
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  );
}
