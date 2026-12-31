import { Cookie, Shield, Zap } from "lucide-react";
import { PlatformIcon } from "./PlatformIcons";
import { Reveal } from "./Reveal";

/**
 * Kobo-style 12-column asymmetric bento grid (7+5, 4+4+4) highlighting
 * the four supported platforms plus cookie support and stream safety.
 */
export function PlatformsGrid() {
  return (
    <section id="platforms" className="mx-auto max-w-container px-6 pt-24">
      <Reveal>
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="eyebrow">Supported platforms</p>
            <h2 className="heading-section mt-2 max-w-[560px]">
              One calm input for the links you actually save.
            </h2>
          </div>
          <p className="max-w-[300px] text-[15px] leading-[1.5] text-ink-mute">
            Powered by yt-dlp with safe flag allowlisting, referer headers, and optional cookie sessions.
          </p>
        </div>
      </Reveal>

      <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-12">
        {/* Row 1: 7 + 5 */}
        <Reveal className="md:col-span-7" delayMs={40}>
          <div className="flex h-full flex-col justify-between overflow-hidden rounded-card bg-tile">
            <div className="sky-patch flex min-h-[210px] items-center justify-between gap-4 p-7">
              <div className="relative z-10 flex items-center gap-4">
                <span className="inline-flex h-14 w-14 items-center justify-center rounded-[18px] bg-white text-[#b42318] shadow-ui">
                  <PlatformIcon platform="youtube" className="h-7 w-7" />
                </span>
                <div>
                  <span className="inline-flex rounded-full bg-white/20 px-2.5 py-0.5 font-mono text-[11px] font-bold text-white ring-1 ring-white/30">
                    144p — 4K · MP3
                  </span>
                  <p className="mt-1.5 text-[24px] font-bold tracking-[-0.03em] text-white">
                    YouTube
                  </p>
                </div>
              </div>

              <div className="relative z-10 hidden flex-col gap-1.5 rounded-[16px] bg-white/95 p-3.5 shadow-ui sm:flex">
                <span className="font-mono text-[10.5px] font-semibold text-ink-mute">
                  Supported paths
                </span>
                <span className="font-mono text-[11.5px] text-ink-strong">/watch?v=…</span>
                <span className="font-mono text-[11.5px] text-ink-strong">/shorts/…</span>
                <span className="font-mono text-[11.5px] text-ink-strong">youtu.be/…</span>
              </div>
            </div>

            <div className="p-6">
              <h3 className="text-[19px] font-bold tracking-[-0.02em] text-ink-strong">
                Full videos, Shorts, and Music.
              </h3>
              <p className="mt-1.5 text-[14.5px] leading-[1.5] text-ink-mute">
                Single videos ignore playlist noise automatically. High-res 1080p–4K streams merge cleanly via ffmpeg into portable MP4.
              </p>
            </div>
          </div>
        </Reveal>

        <Reveal className="md:col-span-5" delayMs={90}>
          <div className="flex h-full flex-col justify-between overflow-hidden rounded-card bg-tile">
            <div className="flex min-h-[210px] items-center justify-center p-7">
              <div className="w-full max-w-[260px] rounded-[18px] bg-white p-4 shadow-card">
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-[14px] bg-ink-strong text-white">
                    <PlatformIcon platform="tiktok" className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-[15px] font-bold text-ink-strong">TikTok</p>
                    <p className="font-mono text-[11px] text-ink-mute">vm · vt · @user</p>
                  </div>
                </div>
                <div className="mt-4 flex items-center justify-between rounded-full bg-brand-50 px-3 py-1.5 text-[12px] font-semibold text-brand-700">
                  <span>Referer header attached</span>
                  <Zap className="h-3.5 w-3.5" />
                </div>
              </div>
            </div>

            <div className="p-6 pt-0">
              <h3 className="text-[19px] font-bold tracking-[-0.02em] text-ink-strong">
                Short links resolved cleanly.
              </h3>
              <p className="mt-1.5 text-[14.5px] leading-[1.5] text-ink-mute">
                Paste mobile share links directly. Direct MP4 streams save fast without re-encoding.
              </p>
            </div>
          </div>
        </Reveal>

        {/* Row 2: 4 + 4 + 4 */}
        <Reveal className="md:col-span-4" delayMs={120}>
          <div className="flex h-full flex-col justify-between rounded-card bg-white p-6 shadow-card">
            <div>
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-[14px] bg-brand-100 text-brand-700">
                <PlatformIcon platform="instagram" className="h-5 w-5" />
              </span>
              <h3 className="mt-4 text-[19px] font-bold tracking-[-0.02em] text-ink-strong">
                Instagram Reels &amp; posts
              </h3>
              <p className="mt-1.5 text-[14.5px] leading-[1.5] text-ink-mute">
                Public posts work out of the box. For login-walled clips, drop your own Netscape cookies file via <code className="rounded bg-tile px-1 py-0.5 font-mono text-[12px] text-ink-strong">COOKIES_FILE</code>.
              </p>
            </div>
            <span className="mt-5 inline-flex w-fit items-center gap-1.5 rounded-full bg-chip px-2.5 py-1 text-[12px] font-semibold text-ink-soft">
              <Cookie className="h-3.5 w-3.5 text-brand-600" />
              Optional cookies
            </span>
          </div>
        </Reveal>

        <Reveal className="md:col-span-4" delayMs={160}>
          <div className="flex h-full flex-col justify-between rounded-card bg-cream p-6 ring-1 ring-line">
            <div>
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-[14px] bg-[#fef3c7] text-[#7a5b00]">
                <PlatformIcon platform="snapchat" className="h-5 w-5" />
              </span>
              <h3 className="mt-4 text-[19px] font-bold tracking-[-0.02em] text-ink-strong">
                Snapchat (best-effort)
              </h3>
              <p className="mt-1.5 text-[14.5px] leading-[1.5] text-ink-soft">
                Public Spotlight URLs are attempted via yt-dlp. If Snapchat blocks extraction, you get a clear message — never a crash.
              </p>
            </div>
            <span className="mt-5 inline-flex w-fit rounded-full bg-white/80 px-2.5 py-1 text-[12px] font-semibold text-gold-700 ring-1 ring-line">
              Best-effort support
            </span>
          </div>
        </Reveal>

        <Reveal className="md:col-span-4" delayMs={200}>
          <div className="flex h-full flex-col justify-between rounded-card bg-white p-6 shadow-card">
            <div>
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-[14px] bg-brand-600 text-white shadow-sm">
                <Shield className="h-5 w-5" />
              </span>
              <h3 className="mt-4 text-[19px] font-bold tracking-[-0.02em] text-ink-strong">
                Safe stream proxy
              </h3>
              <p className="mt-1.5 text-[14.5px] leading-[1.5] text-ink-mute">
                Uses <code className="rounded bg-tile px-1 py-0.5 font-mono text-[12px] text-ink-strong">execFile</code> with an argument allowlist, strict hostname validation, 500 MB cap, and zero shell strings.
              </p>
            </div>
            <span className="mt-5 inline-flex w-fit rounded-full bg-brand-100 px-2.5 py-1 text-[12px] font-semibold text-brand-700">
              No shell injection
            </span>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
