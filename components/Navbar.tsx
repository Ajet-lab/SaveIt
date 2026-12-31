"use client";

import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { SaveItLogo } from "./PlatformIcons";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { label: "How it works", href: "#how" },
  { label: "Platforms", href: "#platforms" },
  { label: "Formats", href: "#formats" },
  { label: "History", href: "#history" },
  { label: "FAQ", href: "#faq" },
];

export function Navbar({ historyCount }: { historyCount: number }) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (menuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 h-[68px] transition-all duration-200",
          scrolled ? "nav-scrolled" : "bg-transparent"
        )}
      >
        <div className="mx-auto flex h-full max-w-[1280px] items-center justify-between px-5 sm:px-8 lg:px-11">
          <div className="flex items-center gap-8">
            <a
              href="#top"
              className="flex items-center gap-2.5 text-[22px] font-bold tracking-[-0.035em] transition-opacity hover:opacity-90"
            >
              <SaveItLogo className="h-8 w-8 rounded-[11px] ring-1 ring-white/25" />
              <span className={cn(scrolled ? "text-ink-strong" : "text-white")}>
                SaveIt
              </span>
            </a>

            <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[14.5px] font-medium transition-colors",
                    scrolled
                      ? "text-ink-soft hover:bg-tile hover:text-ink-strong"
                      : "text-white/90 hover:bg-white/15 hover:text-white"
                  )}
                >
                  {link.label}
                  {link.href === "#history" && historyCount > 0 && (
                    <span
                      className={cn(
                        "rounded-full px-1.5 py-0.5 font-mono text-[11px] font-semibold leading-none tabular-nums",
                        scrolled
                          ? "bg-brand-100 text-brand-700"
                          : "bg-gold-400 text-brand-950"
                      )}
                    >
                      {historyCount}
                    </span>
                  )}
                </a>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-2.5">
            <a
              href="#downloader"
              className={cn(
                "inline-flex h-10 items-center justify-center rounded-full px-4 text-[14px] font-semibold transition-all",
                scrolled ? "btn-primary" : "btn-on-dark"
              )}
            >
              Paste a link
            </a>

            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Open menu"
              className={cn(
                "inline-flex h-10 w-10 items-center justify-center rounded-full transition-colors md:hidden",
                scrolled
                  ? "bg-white text-ink-strong shadow-pill"
                  : "bg-white/20 text-white backdrop-blur-md hover:bg-white/30"
              )}
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile full-screen sheet drawer */}
      {menuOpen && (
        <div
          className="fixed inset-0 z-[60] flex flex-col bg-paper/95 px-6 pb-10 pt-5 backdrop-blur-xl md:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
        >
          <div className="flex items-center justify-between">
            <a
              href="#top"
              onClick={() => setMenuOpen(false)}
              className="flex items-center gap-2.5 text-[23px] font-bold tracking-[-0.035em] text-ink-strong"
            >
              <SaveItLogo />
              <span>SaveIt</span>
            </a>
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              aria-label="Close menu"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-tile text-ink-strong"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <nav className="mt-10 flex flex-col gap-2">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="flex items-center justify-between rounded-tile bg-tile px-5 py-4 text-[18px] font-semibold tracking-[-0.02em] text-ink-strong transition-colors active:bg-brand-100"
              >
                <span>{link.label}</span>
                {link.href === "#history" && historyCount > 0 && (
                  <span className="rounded-full bg-brand-100 px-2.5 py-1 font-mono text-[12px] font-semibold text-brand-700">
                    {historyCount}
                  </span>
                )}
              </a>
            ))}
          </nav>

          <a
            href="#downloader"
            onClick={() => setMenuOpen(false)}
            className="btn-primary mt-auto h-[52px] w-full text-[16px]"
          >
            Paste a link
          </a>
        </div>
      )}
    </>
  );
}
