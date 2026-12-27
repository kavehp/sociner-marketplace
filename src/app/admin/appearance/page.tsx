import {
  getActiveDesignTokens,
  getAllDesignTokenPresets,
  getNavigationMenus,
} from "@/modules/config-engine/loader";
import { AppearanceClient } from "./AppearanceClient";

export default async function AdminAppearancePage() {
  const [activeTokens, presets, menus] = await Promise.all([
    getActiveDesignTokens(),
    getAllDesignTokenPresets(),
    getNavigationMenus(),
  ]);

  const headerMenu = menus.find((m) => m.location === "HEADER");

  return (
    <AppearanceClient
      initialTokens={activeTokens}
      presets={presets}
      initialHeaderItems={headerMenu?.items ?? []}
    />
  );
}
