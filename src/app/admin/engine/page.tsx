import { getPlatformConfig } from "@/modules/config-engine/loader";
import { EngineClient } from "./EngineClient";

export default async function AdminEnginePage() {
  const config = await getPlatformConfig();

  return (
    <EngineClient
      initialRules={config.rules}
      initialCategories={config.categories}
      initialNetworks={config.networks}
      initialFlags={config.flags}
    />
  );
}
