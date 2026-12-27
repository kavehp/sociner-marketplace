"use client";

import { Render, type Data } from "@puckeditor/core";
import { puckConfig } from "./puck.config";

export function PuckRenderer({ data }: { data: Record<string, unknown> }) {
  return <Render config={puckConfig} data={data as Data} />;
}
