"use client";

import { useState, useTransition } from "react";
import { Puck, type Data } from "@puckeditor/core";
import "@puckeditor/core/puck.css";
import { puckConfig } from "@/modules/studio/puck.config";
import { savePuckPageAction } from "@/modules/admin-control/actions";

export function StudioClient({
  initialSlug,
  initialTitle,
  initialData,
}: {
  initialSlug: string;
  initialTitle: string;
  initialData: Record<string, unknown>;
}) {
  const [slug, setSlug] = useState(initialSlug);
  const [title, setTitle] = useState(initialTitle);
  const [status, setStatus] = useState<string | null>(null);
  const [uploadedUrl, setUploadedUrl] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setStatus("Uploading & optimizing image...");
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
    const json = await res.json();
    if (json.ok) {
      setUploadedUrl(json.url);
      setStatus(`Image ready (${json.storage})! Copy URL below into Hero Image URL.`);
    } else {
      setStatus(json.error ?? "Upload failed");
    }
  };

  const handlePublish = (data: Data) => {
    startTransition(async () => {
      const res = await savePuckPageAction({
        slug,
        title,
        layoutData: data as unknown as Record<string, unknown>,
        publish: true,
      });
      setStatus(
        res.ok
          ? `Published ${res.slug} & revalidated edge cache!`
          : res.error ?? "Failed to publish"
      );
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-zinc-800 bg-zinc-900/60 p-4">
        <div className="flex flex-wrap items-center gap-3">
          <input
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            placeholder="/ or /p/contests"
            className="rounded border border-zinc-700 bg-zinc-950 px-3 py-1.5 text-sm font-mono"
          />
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Page Title"
            className="rounded border border-zinc-700 bg-zinc-950 px-3 py-1.5 text-sm"
          />
          <label className="cursor-pointer rounded border border-indigo-500/50 bg-indigo-600/20 px-3 py-1.5 text-xs font-semibold text-indigo-300 hover:bg-indigo-600/30">
            Upload Image
            <input type="file" accept="image/*" onChange={handleUpload} className="hidden" />
          </label>
        </div>
        <div className="flex items-center gap-3">
          {status && <span className="text-xs text-indigo-300">{status}</span>}
          {isPending && <span className="text-xs text-zinc-400">Publishing...</span>}
        </div>
      </div>

      {uploadedUrl && (
        <div className="flex items-center justify-between gap-3 rounded-lg border border-zinc-800 bg-zinc-900 px-4 py-2 text-xs">
          <span className="truncate font-mono text-zinc-300">{uploadedUrl.slice(0, 90)}...</span>
          <button
            onClick={() => {
              navigator.clipboard?.writeText(uploadedUrl);
              setStatus("Copied image URL to clipboard!");
            }}
            className="shrink-0 rounded bg-indigo-600 px-3 py-1 font-semibold text-white hover:bg-indigo-500"
          >
            Copy Image URL
          </button>
        </div>
      )}

      <div className="overflow-hidden rounded-xl border border-zinc-800 bg-white text-zinc-900">
        <Puck
          config={puckConfig}
          data={initialData as Data}
          onPublish={handlePublish}
        />
      </div>
    </div>
  );
}
