"use client";

import { useState } from "react";
import { UploadForm } from "./UploadForm";
import { YoutubeForm } from "./YoutubeForm";

type Source = "file" | "youtube";

const TABS: { id: Source; label: string }[] = [
  { id: "file", label: "영상 파일" },
  { id: "youtube", label: "유튜브 링크" },
];

export function NewJob() {
  const [source, setSource] = useState<Source>("file");

  return (
    <div className="rounded-card border border-line bg-panel p-5 sm:p-6">
      <div role="tablist" className="mb-5 flex gap-1 border-b border-line">
        {TABS.map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={source === t.id}
            onClick={() => setSource(t.id)}
            className={`-mb-px border-b-2 px-3 pb-2.5 text-sm font-bold transition-colors ${
              source === t.id ? "border-brand text-fg" : "border-transparent text-mute hover:text-fg"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>
      {source === "file" ? <UploadForm /> : <YoutubeForm />}
    </div>
  );
}
