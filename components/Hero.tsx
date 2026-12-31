"use client";

import type { RefObject } from "react";
import type { ExtractResponse, NormalizedFormat } from "@/lib/types";
import { DitherCanvas } from "./DitherCanvas";
import { UrlWorkbench, type UrlWorkbenchHandle } from "./UrlWorkbench";

interface HeroProps {
  workbenchRef: RefObject<UrlWorkbenchHandle>;
  onMediaSaved: (payload: {
    url: string;
    data: ExtractResponse;
    format: NormalizedFormat;
  }) => void;
}

export function Hero({ workbenchRef, onMediaSaved }: HeroProps) {
  return (
    <section id="top" className="sky-gradient relative overflow-hidden pb-10 pt-[124px] sm:pt-[142px]">
      {/* Subtle dithered green pixel canvas texture */}
      <div className="pointer-events-none absolute inset-0 opacity-90">
        <DitherCanvas variant="hero" />
      </div>

      {/* Crisp floating geometric accents */}
      <div
        aria-hidden="true"
        className="float-slow pointer-events-none absolute left-[8%] top-[160px] hidden h-9 w-9 rounded-full bg-gold-400 shadow-lg ring-4 ring-white/25 lg:block"
      />
      <div
        aria-hidden="true"
        className="float-slow pointer-events-none absolute right-[10%] top-[136px] hidden h-6 w-6 rotate-12 rounded-[8px] bg-white/90 shadow-md lg:block"
        style={{ animationDelay: "1.2s" }}
      />
      <div
        aria-hidden="true"
        className="float-slow pointer-events-none absolute right-[6%] top-[340px] hidden h-11 w-11 rounded-full bg-gold-400/95 shadow-lg ring-4 ring-white/25 xl:block"
        style={{ animationDelay: "2.1s" }}
      />

      <div className="relative z-10 mx-auto max-w-container px-5 text-center sm:px-6">
        <div className="mx-auto max-w-[760px]">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3.5 py-1.5 text-[13px] font-semibold text-white ring-1 ring-white/30 backdrop-blur-sm">
            <span className="h-2 w-2 rounded-full bg-gold-400" />
            Open-source media downloader
          </span>

          <h1 className="heading-hero mt-5 text-white drop-shadow-[0_4px_20px_rgba(30,64,175,0.28)]">
            Paste a link.{" "}
            <span className="font-display-accent text-[#fde68a]">
              Save it.
            </span>
          </h1>

          <p className="mx-auto mt-5 max-w-[560px] text-[16.5px] font-medium leading-[1.58] text-white/95 drop-shadow-[0_2px_12px_rgba(30,64,175,0.2)] sm:text-[18px]">
            Clean downloads for YouTube, TikTok, Instagram, and Snapchat.
            Pick MP4 up to 4K or crisp MP3 audio — streamed straight to your device.
          </p>
        </div>

        {/* Centerpiece URL workbench inside the signature browser frame */}
        <UrlWorkbench ref={workbenchRef} onMediaSaved={onMediaSaved} />
      </div>
    </section>
  );
}
