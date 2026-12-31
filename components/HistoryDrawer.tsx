"use client";

import { Clock, ExternalLink, RotateCcw, Trash2 } from "lucide-react";
import { PLATFORM_META } from "@/lib/platforms";
import type { HistoryItem } from "@/lib/types";
import { cn, formatDuration, formatRelativeTime } from "@/lib/utils";
import { PlatformIcon } from "./PlatformIcons";
import { Reveal } from "./Reveal";

interface HistorySectionProps {
  items: HistoryItem[];
  onReload: (url: string) => void;
  onRemove: (id: string) => void;
  onClear: () => void;
}

export function HistorySection({
  items,
  onReload,
  onRemove,
  onClear,
}: HistorySectionProps) {
  return (
    <section id="history" className="mx-auto max-w-container px-6 pt-24">
      <Reveal>
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="eyebrow">Recent saves</p>
            <h2 className="heading-section mt-2">Stored locally on your device.</h2>
          </div>

          {items.length > 0 && (
            <button
              type="button"
              onClick={onClear}
              className="btn-ghost h-10 w-fit px-4 text-[13.5px] text-ink-soft"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear history
            </button>
          )}
        </div>
      </Reveal>

      {items.length === 0 ? (
        <Reveal delayMs={80}>
          <div className="mt-8 rounded-card bg-tile px-6 py-12 text-center">
            <p className="text-[16px] font-semibold text-ink-strong">
              Nothing saved yet.
            </p>
            <p className="mt-1.5 text-[14.5px] text-ink-mute">
              Links you download appear here automatically via localStorage. No account, no cloud.
            </p>
          </div>
        </Reveal>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item, index) => {
            const meta = PLATFORM_META[item.platform];
            return (
              <Reveal key={item.id} delayMs={Math.min(index * 45, 220)}>
                <article className="group flex h-full flex-col overflow-hidden rounded-card bg-white p-3.5 shadow-card transition-transform duration-200 hover:-translate-y-0.5">
                  <div className="relative aspect-video overflow-hidden rounded-[16px] bg-tile">
                    {item.thumbnail ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={item.thumbnail}
                        alt={item.title}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-brand-600/60">
                        <PlatformIcon platform={item.platform} className="h-8 w-8" />
                      </div>
                    )}

                    {item.duration ? (
                      <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-full bg-ink-strong/80 px-2 py-0.5 font-mono text-[11px] text-white backdrop-blur-sm tabular-nums">
                        <Clock className="h-2.5 w-2.5" />
                        {formatDuration(item.duration)}
                      </span>
                    ) : null}
                  </div>

                  <div className="flex flex-1 flex-col px-1 pt-3">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={cn(
                          "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold",
                          meta.accentBg,
                          meta.accentText
                        )}
                      >
                        <PlatformIcon platform={item.platform} className="h-3 w-3" />
                        {meta.shortName}
                      </span>
                      <span className="font-mono text-[11px] font-medium text-ink-mute tabular-nums">
                        {formatRelativeTime(item.savedAt)}
                      </span>
                    </div>

                    <h3 className="mt-2 line-clamp-2 text-[15px] font-bold leading-[1.3] tracking-[-0.015em] text-ink-strong">
                      {item.title}
                    </h3>

                    <p className="mt-1 font-mono text-[11.5px] font-medium text-brand-700">
                      {item.formatLabel}
                    </p>

                    <div className="mt-auto flex items-center justify-between gap-2 pt-3.5">
                      <button
                        type="button"
                        onClick={() => onReload(item.url)}
                        className="inline-flex items-center gap-1.5 rounded-full bg-tile px-3 py-1.5 text-[12.5px] font-semibold text-ink-strong transition-colors hover:bg-brand-100 hover:text-brand-700"
                      >
                        <RotateCcw className="h-3 w-3" />
                        Load again
                      </button>

                      <div className="flex items-center gap-1">
                        <a
                          href={item.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label="Open original link"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-full text-ink-mute transition-colors hover:bg-tile hover:text-ink-strong"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                        <button
                          type="button"
                          onClick={() => onRemove(item.id)}
                          aria-label="Remove from history"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-full text-ink-mute transition-colors hover:bg-danger-soft hover:text-danger"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>
      )}
    </section>
  );
}
