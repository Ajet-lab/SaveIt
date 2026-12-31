"use client";

import {
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  forwardRef,
  type ClipboardEvent,
  type FormEvent,
} from "react";
import {
  AlertCircle,
  ArrowRight,
  ClipboardPaste,
  Link2,
  Loader2,
  ShieldCheck,
  X,
} from "lucide-react";
import { detectPlatformFromInput, PLATFORM_META } from "@/lib/platforms";
import type {
  ApiErrorResponse,
  ExtractResponse,
  NormalizedFormat,
  Platform,
} from "@/lib/types";
import { cn } from "@/lib/utils";
import { PlatformIcon } from "./PlatformIcons";
import { ResultCard } from "./ResultCard";

export interface UrlWorkbenchHandle {
  loadAndExtract: (url: string) => void;
}

interface UrlWorkbenchProps {
  onMediaSaved: (payload: {
    url: string;
    data: ExtractResponse;
    format: NormalizedFormat;
  }) => void;
}

export const UrlWorkbench = forwardRef<UrlWorkbenchHandle, UrlWorkbenchProps>(
  function UrlWorkbench({ onMediaSaved }, ref) {
    const [url, setUrl] = useState("");
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState<ExtractResponse | null>(null);
    const [error, setError] = useState<ApiErrorResponse | null>(null);
    const [detectedPlatform, setDetectedPlatform] = useState<Platform | null>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
      setDetectedPlatform(detectPlatformFromInput(url));
    }, [url]);

    const runExtract = useCallback(async (rawUrl: string) => {
      const cleaned = rawUrl.trim();
      if (!cleaned) {
        setError({
          code: "INVALID_URL",
          error: "Paste a YouTube, TikTok, Instagram, or Snapchat link first.",
        });
        inputRef.current?.focus();
        return;
      }

      const detected = detectPlatformFromInput(cleaned);
      if (!detected) {
        setResult(null);
        setError({
          code: "UNSUPPORTED_URL",
          error:
            "That link isn't supported yet. SaveIt works with YouTube, TikTok, Instagram, and Snapchat URLs.",
        });
        return;
      }

      setLoading(true);
      setError(null);
      setResult(null);

      try {
        const res = await fetch("/api/extract", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ url: cleaned }),
        });

        const payload = await res.json();

        if (!res.ok) {
          setError(payload as ApiErrorResponse);
          return;
        }

        setResult(payload as ExtractResponse);
      } catch {
        setError({
          code: "EXTRACTION_FAILED",
          error: "Could not reach the SaveIt API. Make sure the server is running.",
        });
      } finally {
        setLoading(false);
      }
    }, []);

    useImperativeHandle(
      ref,
      () => ({
        loadAndExtract(nextUrl: string) {
          setUrl(nextUrl);
          const el = document.getElementById("downloader");
          el?.scrollIntoView({ behavior: "smooth", block: "center" });
          void runExtract(nextUrl);
        },
      }),
      [runExtract]
    );

    const handleSubmit = (e: FormEvent) => {
      e.preventDefault();
      void runExtract(url);
    };

    const handlePaste = (e: ClipboardEvent<HTMLInputElement>) => {
      const pasted = e.clipboardData.getData("text").trim();
      if (pasted && detectPlatformFromInput(pasted)) {
        // Let the value update smoothly and immediately resolve metadata on paste
        window.setTimeout(() => {
          void runExtract(pasted);
        }, 20);
      }
    };

    const handlePasteButton = async () => {
      try {
        const text = await navigator.clipboard.readText();
        if (text.trim()) {
          setUrl(text.trim());
          setError(null);
          if (detectPlatformFromInput(text.trim())) {
            void runExtract(text.trim());
          }
        }
      } catch {
        inputRef.current?.focus();
      }
    };

    const handleClear = () => {
      setUrl("");
      setResult(null);
      setError(null);
      inputRef.current?.focus();
    };

    return (
      <div
        id="downloader"
        className="mx-auto mt-12 w-full max-w-[920px] scroll-mt-24 overflow-hidden rounded-[18px] bg-white/95 shadow-ui ring-1 ring-ink/10 backdrop-blur-md"
      >
        {/* Minimal macOS-inspired window chrome echoing kobo-vert.vercel.app */}
        <div className="flex items-center justify-between border-b border-line bg-paper/90 px-4 py-3">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-[#e58c82]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#f2ca63]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#68bd8f]" />
          </div>

          <div className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 font-mono text-[11.5px] font-medium text-ink-mute ring-1 ring-line">
            <ShieldCheck className="h-3.5 w-3.5 text-brand-600" />
            <span>saveit / stream-proxy</span>
          </div>

          <span className="hidden text-[11.5px] font-medium text-ink-mute sm:inline">
            Open source · Zero ads
          </span>
        </div>

        {/* Main workbench body */}
        <div className="p-5 sm:p-7">
          <form onSubmit={handleSubmit} className="relative">
            <div
              className={cn(
                "flex flex-col gap-2.5 rounded-[20px] bg-paper p-2 ring-1 transition-all sm:flex-row sm:items-center",
                error
                  ? "ring-danger/50 focus-within:ring-2 focus-within:ring-danger"
                  : "ring-line focus-within:bg-white focus-within:ring-2 focus-within:ring-brand-600"
              )}
            >
              <div className="flex min-w-0 flex-1 items-center gap-2.5 px-3 py-2">
                {/* Auto-detected platform badge or link icon */}
                {detectedPlatform ? (
                  <span
                    className={cn(
                      "inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px] font-semibold transition-all",
                      PLATFORM_META[detectedPlatform].accentBg,
                      PLATFORM_META[detectedPlatform].accentText
                    )}
                  >
                    <PlatformIcon platform={detectedPlatform} className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">
                      {PLATFORM_META[detectedPlatform].shortName}
                    </span>
                  </span>
                ) : (
                  <Link2 className="h-5 w-5 shrink-0 text-ink-mute" />
                )}

                <input
                  ref={inputRef}
                  type="url"
                  inputMode="url"
                  value={url}
                  onChange={(e) => {
                    setUrl(e.target.value);
                    if (error) setError(null);
                  }}
                  onPaste={handlePaste}
                  placeholder="Paste a YouTube, TikTok, Instagram, or Snapchat link…"
                  aria-label="Video URL"
                  autoComplete="off"
                  spellCheck={false}
                  className="w-full min-w-0 bg-transparent text-[15.5px] font-medium text-ink-strong placeholder:text-ink-mute/75 focus:outline-none"
                />

                {url ? (
                  <button
                    type="button"
                    onClick={handleClear}
                    aria-label="Clear URL"
                    className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-ink-mute transition-colors hover:bg-mist hover:text-ink-strong"
                  >
                    <X className="h-4 w-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handlePasteButton}
                    className="hidden shrink-0 items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[12px] font-semibold text-ink-soft ring-1 ring-line transition-colors hover:bg-tile sm:inline-flex"
                  >
                    <ClipboardPaste className="h-3.5 w-3.5" />
                    Paste
                  </button>
                )}
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn-primary h-[48px] shrink-0 px-6 text-[15px] disabled:opacity-70"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Reading link…
                  </>
                ) : (
                  <>
                    Save it
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Subtle supported-platform hint row */}
          {!loading && !result && !error && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 px-1 text-[12.5px] text-ink-mute">
              <div className="flex flex-wrap items-center gap-3">
                {(["youtube", "tiktok", "instagram", "snapchat"] as const).map(
                  (platform) => (
                    <span
                      key={platform}
                      className={cn(
                        "inline-flex items-center gap-1.5 font-medium transition-colors",
                        detectedPlatform === platform && "font-semibold text-brand-700"
                      )}
                    >
                      <PlatformIcon platform={platform} className="h-3.5 w-3.5 opacity-80" />
                      {PLATFORM_META[platform].shortName}
                    </span>
                  )
                )}
              </div>
              <span className="font-mono text-[11.5px] text-ink-mute">
                Paste auto-detects &amp; fetches formats
              </span>
            </div>
          )}

          {/* Friendly inline error banner */}
          {error && (
            <div
              role="alert"
              className={cn(
                "mt-4 flex items-start gap-3 rounded-[16px] px-4 py-3.5 text-left text-[14px] font-medium",
                error.code === "SNAPCHAT_UNSUPPORTED" || error.code === "RATE_LIMITED"
                  ? "bg-warning-soft text-warning"
                  : "bg-danger-soft text-danger"
              )}
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <div className="min-w-0 flex-1">
                <p className="leading-[1.45]">{error.error}</p>
                {error.code === "YTDLP_NOT_FOUND" && (
                  <p className="mt-1 font-mono text-[12px] opacity-85">
                    Install with: pip install -U yt-dlp
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Loading skeleton matching ResultCard geometry */}
          {loading && (
            <div
              className="mt-5 rounded-[22px] bg-white p-4 shadow-card sm:p-5"
              aria-live="polite"
              aria-busy="true"
            >
              <div className="flex flex-col gap-5 sm:flex-row">
                <div className="skeleton aspect-video w-full shrink-0 rounded-[16px] sm:w-[230px]" />
                <div className="flex flex-1 flex-col gap-3 py-1">
                  <div className="skeleton h-6 w-24 rounded-full" />
                  <div className="skeleton h-6 w-11/12 rounded-lg" />
                  <div className="skeleton h-6 w-2/3 rounded-lg" />
                  <div className="skeleton mt-auto h-9 w-52 rounded-full" />
                </div>
              </div>
              <div className="mt-5 grid grid-cols-2 gap-2 border-t border-line pt-4 sm:grid-cols-4">
                <div className="skeleton h-[72px] rounded-[14px]" />
                <div className="skeleton h-[72px] rounded-[14px]" />
                <div className="skeleton h-[72px] rounded-[14px]" />
                <div className="skeleton h-[72px] rounded-[14px]" />
              </div>
            </div>
          )}

          {/* Extracted media card */}
          {!loading && result && (
            <ResultCard
              data={result}
              sourceUrl={url}
              onSaved={(format) =>
                onMediaSaved({
                  url: result.webpageUrl || url.trim(),
                  data: result,
                  format,
                })
              }
            />
          )}
        </div>
      </div>
    );
  }
);
