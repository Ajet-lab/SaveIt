import { Check, Lock } from "lucide-react";
import { Reveal } from "./Reveal";

/**
 * Kobo's 3-column pricing section repurposed as "Formats & Quality".
 */
const TIERS = [
  {
    name: "MP4 Video",
    badge: "Most used",
    highlight: true,
    figure: "144p–4K",
    sublabel: "Adaptive video + audio",
    features: [
      "Direct progressive MP4 when available",
      "1080p, 1440p, and 4K via ffmpeg merge",
      "Original frame rate & aspect preserved",
      "Clean RFC 5987 unicode filenames",
    ],
    cta: "Pick MP4 above",
    href: "#downloader",
    locked: false,
  },
  {
    name: "Audio Only",
    badge: "MP3 & M4A",
    highlight: false,
    figure: "320 kbps",
    sublabel: "Clean soundtrack extraction",
    features: [
      "MP3 at 320, 192, or 128 kbps",
      "Native M4A stream (no re-encode)",
      "Accurate duration-based size hints",
      "Plays everywhere offline",
    ],
    cta: "Extract audio",
    href: "#downloader",
    locked: false,
  },
  {
    name: "Batch Queue",
    badge: "Idea for later",
    highlight: false,
    figure: "Multi-URL",
    sublabel: "Open-source roadmap",
    features: [
      "Full playlist ZIP streaming",
      "Subtitle (.srt / .vtt) sidecars",
      "SponsorBlock trim toggles",
      "Desktop tray watcher",
    ],
    cta: "Single link mode active",
    href: "#downloader",
    locked: true,
  },
];

export function FormatsSection() {
  return (
    <section id="formats" className="mx-auto max-w-pricing px-6 pt-24">
      <Reveal className="text-center">
        <p className="eyebrow">Formats &amp; quality</p>
        <h2 className="heading-section mx-auto mt-2 max-w-[560px]">
          Every resolution you need.{" "}
          <span className="font-display-accent text-brand-600">
            Nothing you don&apos;t.
          </span>
        </h2>
      </Reveal>

      <div className="mt-12 grid grid-cols-1 gap-4 md:grid-cols-3">
        {TIERS.map((tier, idx) => (
          <Reveal key={tier.name} delayMs={idx * 70}>
            <div
              className={`flex h-full flex-col rounded-card bg-white p-6 ${
                tier.highlight
                  ? "ring-2 ring-brand-600 shadow-[0_24px_48px_-28px_rgba(37,99,235,0.32)]"
                  : "shadow-card"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-[18px] font-bold tracking-[-0.02em] text-ink-strong">
                  {tier.name}
                </h3>
                <span
                  className={`rounded-full px-2.5 py-1 text-[11.5px] font-bold ${
                    tier.highlight
                      ? "bg-brand-100 text-brand-700"
                      : tier.locked
                      ? "bg-chip text-ink-mute"
                      : "bg-tile text-ink-soft"
                  }`}
                >
                  {tier.badge}
                </span>
              </div>

              <p
                className={`mt-5 font-mono text-[36px] font-bold leading-none tracking-[-0.04em] text-ink-strong tabular-nums ${
                  tier.locked ? "select-none blur-[4px] opacity-60" : ""
                }`}
              >
                {tier.figure}
              </p>
              <p className="mt-2 text-[13.5px] font-medium text-ink-mute">
                {tier.sublabel}
              </p>

              <ul className="mt-6 flex flex-1 flex-col gap-3 border-t border-line pt-5">
                {tier.features.map((feat) => (
                  <li
                    key={feat}
                    className={`flex items-start gap-2.5 text-[14px] leading-[1.45] ${
                      tier.locked
                        ? "select-none text-ink-mute blur-[2.5px] opacity-70"
                        : "text-ink-soft"
                    }`}
                  >
                    <span
                      className={`mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${
                        tier.locked
                          ? "bg-mist text-ink-mute"
                          : "bg-brand-100 text-brand-600"
                      }`}
                    >
                      {tier.locked ? (
                        <Lock className="h-3 w-3" />
                      ) : (
                        <Check className="h-3 w-3 stroke-[2.8]" />
                      )}
                    </span>
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>

              {tier.locked ? (
                <span className="mt-7 inline-flex h-11 w-full items-center justify-center rounded-full bg-chip text-[14px] font-semibold text-ink-mute">
                  {tier.cta}
                </span>
              ) : (
                <a
                  href={tier.href}
                  className={`mt-7 h-11 w-full text-[14.5px] ${
                    tier.highlight ? "btn-primary" : "btn-ghost"
                  }`}
                >
                  {tier.cta}
                </a>
              )}
            </div>
          </Reveal>
        ))}
      </div>

      <p className="mt-6 text-center text-[13.5px] text-ink-mute">
        All downloads are capped at 500 MB per file by default (configurable via{" "}
        <code className="rounded bg-tile px-1.5 py-0.5 font-mono text-[12px] text-ink-strong">
          MAX_DOWNLOAD_MB
        </code>
        ).
      </p>
    </section>
  );
}
