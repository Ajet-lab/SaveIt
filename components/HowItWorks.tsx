import { ArrowDownToLine, Check, Link2, SlidersHorizontal } from "lucide-react";
import { Reveal } from "./Reveal";

const STEPS = [
  {
    index: "01",
    title: "Paste any supported link",
    description:
      "Drop a YouTube, TikTok, Instagram, or Snapchat URL into the bar. SaveIt detects the source immediately.",
    visual: (
      <div className="sky-patch flex h-[280px] flex-col items-center justify-center rounded-[26px] p-6">
        <div className="relative z-10 w-full max-w-[270px] rounded-[18px] bg-white p-3.5 shadow-ui">
          <div className="flex items-center gap-2 rounded-full bg-paper px-3 py-2 ring-1 ring-line">
            <Link2 className="h-3.5 w-3.5 shrink-0 text-brand-600" />
            <span className="truncate font-mono text-[11px] text-ink-soft">
              youtu.be/dQw4w9WgXcQ
            </span>
          </div>
          <div className="mt-3 flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-100 px-2.5 py-1 text-[11px] font-bold text-brand-700">
              <span className="h-1.5 w-1.5 rounded-full bg-brand-600" />
              YouTube detected
            </span>
            <span className="font-mono text-[10.5px] text-ink-mute">Ready</span>
          </div>
        </div>
      </div>
    ),
  },
  {
    index: "02",
    title: "Pick format and quality",
    description:
      "Choose MP4 from 144p up to 4K, or pull clean M4A and MP3 audio bitrates with live file-size estimates.",
    visual: (
      <div className="flex h-[280px] flex-col items-center justify-center rounded-[26px] bg-tile p-6">
        <div className="w-full max-w-[270px] rounded-[18px] bg-white p-3.5 shadow-card">
          <div className="mb-2.5 flex items-center gap-1.5 text-[11.5px] font-bold text-ink-strong">
            <SlidersHorizontal className="h-3.5 w-3.5 text-brand-600" />
            Available streams
          </div>
          <div className="grid grid-cols-2 gap-2">
            {[
              { ext: "MP4", q: "1080p HD", active: true },
              { ext: "MP4", q: "720p HD", active: false },
              { ext: "MP3", q: "320 kbps", active: false },
              { ext: "M4A", q: "Best audio", active: false },
            ].map((item) => (
              <div
                key={item.q}
                className={`rounded-[12px] px-2.5 py-2 text-left ${
                  item.active
                    ? "bg-brand-50 ring-2 ring-brand-600"
                    : "bg-tile"
                }`}
              >
                <span className="block font-mono text-[10px] font-bold text-brand-700">
                  {item.ext}
                </span>
                <span className="text-[12px] font-bold text-ink-strong">
                  {item.q}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    ),
  },
  {
    index: "03",
    title: "Stream straight to disk",
    description:
      "Your server proxies the media with safe attachment headers — no popups, no redirect maze, no buffering.",
    visual: (
      <div className="sky-patch flex h-[280px] flex-col items-center justify-center rounded-[26px] p-6">
        <div className="relative z-10 w-full max-w-[270px] rounded-[18px] bg-white p-4 shadow-ui">
          <div className="flex items-center justify-between">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-brand-600 text-white shadow-sm">
              <ArrowDownToLine className="h-4 w-4" />
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-brand-100 px-2.5 py-1 text-[11px] font-bold text-brand-700">
              <Check className="h-3 w-3" />
              Streaming
            </span>
          </div>
          <p className="mt-3 truncate font-mono text-[11.5px] font-semibold text-ink-strong">
            studio-session-1080p.mp4
          </p>
          <div className="mt-2.5 h-2 overflow-hidden rounded-full bg-mist">
            <div className="h-full w-4/5 rounded-full bg-brand-600" />
          </div>
          <div className="mt-2 flex items-center justify-between font-mono text-[10.5px] text-ink-mute tabular-nums">
            <span>42.8 MB / 53.1 MB</span>
            <span>proxied</span>
          </div>
        </div>
      </div>
    ),
  },
];

export function HowItWorks() {
  return (
    <section id="how" className="mx-auto max-w-container px-6 pt-24">
      <Reveal className="text-center">
        <p className="eyebrow">How it works</p>
        <h2 className="heading-section mx-auto mt-2 max-w-[560px]">
          Three steps.{" "}
          <span className="font-display-accent text-brand-600">
            Zero clutter.
          </span>
        </h2>
      </Reveal>

      <div className="mt-12 grid grid-cols-1 gap-4 md:grid-cols-3">
        {STEPS.map((step, i) => (
          <Reveal key={step.index} delayMs={i * 75}>
            <div className="flex h-full flex-col">
              {step.visual}
              <div className="px-1 pt-5">
                <span className="font-mono text-[13px] font-bold text-brand-600 tabular-nums">
                  {step.index}
                </span>
                <h3 className="mt-1.5 text-[19.5px] font-bold leading-[1.25] tracking-[-0.02em] text-ink-strong">
                  {step.title}
                </h3>
                <p className="mt-2 text-[14.5px] leading-[1.52] text-ink-mute">
                  {step.description}
                </p>
              </div>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
