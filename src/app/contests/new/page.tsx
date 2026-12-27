import {
  getCategoriesSchema,
  getPlatformRules,
} from "@/modules/config-engine/loader";
import { ContestWizardClient } from "./ContestWizardClient";

export default async function NewContestPage() {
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
