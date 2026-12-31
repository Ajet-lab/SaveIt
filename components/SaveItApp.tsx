"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  clearHistory,
  loadHistory,
  removeHistoryItem,
  saveHistoryItem,
} from "@/lib/history";
import type {
  ExtractResponse,
  HistoryItem,
  NormalizedFormat,
} from "@/lib/types";
import { FaqSection } from "./FaqSection";
import { Footer } from "./Footer";
import { FormatsSection } from "./FormatsSection";
import { Hero } from "./Hero";
import { HistorySection } from "./HistoryDrawer";
import { HowItWorks } from "./HowItWorks";
import { Navbar } from "./Navbar";
import { PlatformsGrid } from "./PlatformsGrid";
import type { UrlWorkbenchHandle } from "./UrlWorkbench";

export function SaveItApp() {
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const workbenchRef = useRef<UrlWorkbenchHandle>(null);

  useEffect(() => {
    setHistory(loadHistory());
  }, []);

  const handleMediaSaved = useCallback(
    ({
      url,
      data,
      format,
    }: {
      url: string;
      data: ExtractResponse;
      format: NormalizedFormat;
    }) => {
      const id =
        typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

      const next = saveHistoryItem({
        id,
        url,
        title: data.title,
        thumbnail: data.thumbnail,
        platform: data.platform,
        duration: data.duration,
        formatLabel: format.label,
        savedAt: Date.now(),
      });
      setHistory(next);
    },
    []
  );

  const handleReload = useCallback((url: string) => {
    workbenchRef.current?.loadAndExtract(url);
  }, []);

  const handleRemove = useCallback((id: string) => {
    setHistory(removeHistoryItem(id));
  }, []);

  const handleClear = useCallback(() => {
    setHistory(clearHistory());
  }, []);

  return (
    <div className="min-h-screen bg-paper text-ink">
      <Navbar historyCount={history.length} />

      <main>
        <Hero workbenchRef={workbenchRef} onMediaSaved={handleMediaSaved} />
        <HowItWorks />
        <PlatformsGrid />
        <FormatsSection />
        <HistorySection
          items={history}
          onReload={handleReload}
          onRemove={handleRemove}
          onClear={handleClear}
        />
        <FaqSection />
      </main>

      <Footer />
    </div>
  );
}
