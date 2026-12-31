import { ArrowUpRight } from "lucide-react";
import { DitherCanvas } from "./DitherCanvas";
import { SaveItLogo } from "./PlatformIcons";

export function Footer() {
  return (
    <footer className="relative overflow-hidden bg-brand-950 text-white">
      {/* Pre-footer dithered White -> Cobalt -> Deep Ink horizon CTA band */}
      <div className="relative flex min-h-[420px] flex-col items-center justify-center overflow-hidden px-6 py-24 text-center sm:min-h-[480px]">
        <div className="pointer-events-none absolute inset-0">
          <DitherCanvas variant="horizon" />
        </div>

        <div className="relative z-10 mx-auto max-w-[760px]">
          <h2 className="heading-cta text-white drop-shadow-[0_4px_24px_rgba(11,18,33,0.55)]">
            Keep the clips{" "}
            <span className="font-display-accent text-[#fde68a]">
              worth keeping.
            </span>
          </h2>
          <p className="mx-auto mt-4 max-w-[460px] text-[16px] font-medium leading-[1.5] text-white/90 drop-shadow-[0_2px_14px_rgba(11,18,33,0.65)]">
            Open source, zero ads, no trackers. Just paste a link and stream it home.
          </p>

          <a
            href="#downloader"
            className="kf-cta mt-8 h-[60px] pl-7 pr-3 text-[17px] font-bold shadow-ui"
          >
            <span>Open SaveIt</span>
            <span className="kf-cta-badge inline-flex h-[40px] w-[40px] items-center justify-center rounded-full">
              <ArrowUpRight className="h-5 w-5" />
            </span>
          </a>
        </div>
      </div>

      {/* Subtle swaying botanical SVG line art behind deep ink footer */}
      <div className="relative border-t border-white/10">
        <svg
          viewBox="0 0 240 240"
          fill="none"
          aria-hidden="true"
          className="botany-sway pointer-events-none absolute bottom-0 right-4 h-56 w-56 text-brand-400/15"
        >
          <path
            d="M120 235C118 165 104 98 62 38M120 235C126 168 152 108 198 54M114 148C86 138 66 122 50 96M130 132C158 122 180 104 196 80M108 98C88 84 78 66 74 44"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </svg>

        <div className="relative z-10 mx-auto max-w-footer px-6 py-14 sm:px-10">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
            <div>
              <a
                href="#top"
                className="inline-flex items-center gap-2.5 text-[22px] font-bold tracking-[-0.03em] text-white"
              >
                <SaveItLogo className="h-8 w-8 rounded-[11px] ring-1 ring-white/20" />
                <span>SaveIt</span>
              </a>
              <p className="mt-3 max-w-[300px] text-[14.5px] leading-[1.55] text-slate-400">
                An open-source video downloader built with Next.js 14, Tailwind CSS, yt-dlp, and ffmpeg.
              </p>
            </div>

            <div>
              <p className="text-[13px] font-bold uppercase tracking-[0.04em] text-slate-400">
                Product
              </p>
              <ul className="mt-4 flex flex-col gap-2.5 text-[14.5px] text-white/85">
                <li>
                  <a href="#downloader" className="kf-link">
                    Downloader
                  </a>
                </li>
                <li>
                  <a href="#how" className="kf-link">
                    How it works
                  </a>
                </li>
                <li>
                  <a href="#platforms" className="kf-link">
                    Platforms
                  </a>
                </li>
                <li>
                  <a href="#formats" className="kf-link">
                    Formats &amp; quality
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <p className="text-[13px] font-bold uppercase tracking-[0.04em] text-slate-400">
                App
              </p>
              <ul className="mt-4 flex flex-col gap-2.5 text-[14.5px] text-white/85">
                <li>
                  <a href="#history" className="kf-link">
                    Saved history
                  </a>
                </li>
                <li>
                  <a href="#faq" className="kf-link">
                    FAQ
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-white/15 pt-6 text-[13px] text-slate-400 sm:flex-row sm:items-center">
            <p>Open source. Respect platform terms and creator copyrights.</p>
            <p className="font-mono text-[12px]">
              Next.js 14 · yt-dlp · ffmpeg
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
