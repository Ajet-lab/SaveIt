"use client";

import { useState } from "react";
import { Minus, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { Reveal } from "./Reveal";

const FAQS = [
  {
    q: "Why do I need both yt-dlp and ffmpeg?",
    a: "yt-dlp handles extracting metadata and downloading streams from each platform. ffmpeg is required only when merging separate high-resolution video + audio tracks (like 1080p or 4K YouTube MP4s) and converting audio into MP3.",
  },
  {
    q: "Why proxy the download instead of redirecting to the video URL?",
    a: "Direct CDN URLs from YouTube, TikTok, and Instagram expire quickly and often enforce Referer headers or CORS blocks. Proxying the stream through SaveIt adds proper attachment headers and keeps the download reliable.",
  },
  {
    q: "An Instagram or TikTok link says it needs login. What now?",
    a: "Export a Netscape-format cookies.txt file from a browser session you own and point COOKIES_FILE in your .env file to it. SaveIt passes it safely to yt-dlp only when the file exists.",
  },
  {
    q: "Why does Snapchat fail sometimes?",
    a: "Snapchat restricts automated extraction heavily and changes its web endpoints frequently. Public Spotlight clips work best-effort, and if extraction fails SaveIt returns a clear message instead of throwing an error.",
  },
  {
    q: "Where is my download history stored?",
    a: "Solely in your browser's localStorage. SaveIt has no database, no accounts, and no telemetry. You can clear your history at any time with one click.",
  },
  {
    q: "Why might extraction suddenly stop working next month?",
    a: "Platforms periodically update their players and anti-scraping measures. Running `pip install -U yt-dlp` (or rebuilding the Docker image) almost always restores compatibility.",
  },
];

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="faq" className="mx-auto max-w-container px-6 pt-24 pb-24">
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-14">
        <Reveal>
          <div className="lg:sticky lg:top-24">
            <p className="eyebrow">FAQ</p>
            <h2 className="heading-section mt-2">
              Questions before you run it?
            </h2>
            <p className="mt-4 max-w-[340px] text-[15px] leading-[1.55] text-ink-mute">
              SaveIt is open source and built to run cleanly on your machine or
              self-hosted container. Check the README for full setup steps.
            </p>
          </div>
        </Reveal>

        <div className="flex flex-col gap-2.5">
          {FAQS.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <Reveal key={item.q} delayMs={idx * 40}>
                <div
                  className={cn(
                    "overflow-hidden rounded-tile transition-all duration-200",
                    isOpen
                      ? "bg-white shadow-card"
                      : "bg-tile hover:bg-mist"
                  )}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenIndex(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
                  >
                    <span className="text-[16px] font-bold tracking-[-0.015em] text-ink-strong">
                      {item.q}
                    </span>
                    <span
                      className={cn(
                        "inline-flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-full transition-colors",
                        isOpen
                          ? "bg-ink-strong text-white"
                          : "bg-white text-ink-strong shadow-sm"
                      )}
                    >
                      {isOpen ? (
                        <Minus className="h-4 w-4" />
                      ) : (
                        <Plus className="h-4 w-4" />
                      )}
                    </span>
                  </button>

                  {isOpen && (
                    <div className="px-5 pb-5 pr-12 text-[14.5px] leading-[1.6] text-ink-soft">
                      {item.a}
                    </div>
                  )}
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
