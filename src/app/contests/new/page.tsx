import {
  getCategoriesSchema,
  getPlatformRules,
} from "@/modules/config-engine/loader";
import { ContestWizardClient } from "./ContestWizardClient";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

export default async function NewContestPage() {
  const [categories, rules] = await Promise.all([
    getCategoriesSchema(),
    getPlatformRules(),
  ]);

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <main className="flex-1">
        <ContestWizardClient
          categories={categories}
          defaultSplit={rules.splitPoolDefaults}
        />
      </main>
      <SiteFooter />
    </div>
  );
}
