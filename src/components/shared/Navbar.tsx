"use client";

import Link from "next/link";
import { Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { LinkButton } from "@/components/shared/Button";

const NAV_LINKS = [
  { href: "/#how-it-works", label: "How it works" },
  { href: "/#capabilities", label: "Capabilities" },
  { href: "/#sample-report", label: "Sample report" },
  { href: "/#providers", label: "Providers" },
  { href: "/#security", label: "Security" },
  { href: "/#faq", label: "FAQ" },
] as const;

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMobileOpen(false);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-[#060b18]/92 backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="group inline-flex items-center gap-2.5 rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400"
        >
          <span
            aria-hidden="true"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-blue-500/40 bg-blue-600/15 text-blue-400 transition-colors group-hover:border-blue-400/60"
          >
            <svg
              viewBox="0 0 24 24"
              className="h-4 w-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M4 7h16" />
              <path d="M12 7v11" />
              <path d="M7 14l5 4 5-4" />
            </svg>
          </span>
          <span className="flex items-baseline gap-2">
            <span className="text-base font-semibold tracking-tight text-slate-50">
              TokenWise
            </span>
            <span className="hidden text-xs font-medium text-slate-400 sm:inline">
              by Meterline
            </span>
          </span>
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-6 lg:flex"
        >
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-slate-300 transition-colors hover:text-slate-50 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-400"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <LinkButton href="/analyze" variant="primary" size="sm">
            Analyze my LLM costs
          </LinkButton>
        </div>

        <button
          type="button"
          aria-expanded={mobileOpen}
          aria-controls="mobile-primary-nav"
          aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-slate-800 bg-[#0b1224] text-slate-200 transition-colors hover:border-slate-700 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400 lg:hidden"
        >
          {mobileOpen ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
      </div>

      {mobileOpen && (
        <nav
          id="mobile-primary-nav"
          aria-label="Mobile navigation"
          className="border-t border-slate-800 bg-[#060b18] px-4 py-4 lg:hidden"
        >
          <div className="flex flex-col space-y-1">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => {
                  window.requestAnimationFrame(() => setMobileOpen(false));
                }}
                className="flex min-h-11 items-center rounded-lg px-3 text-sm font-medium text-slate-200 transition-colors hover:bg-slate-900 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400"
              >
                {item.label}
              </Link>
            ))}
            <div className="pt-3">
              <LinkButton
                href="/analyze"
                variant="primary"
                size="md"
                className="w-full"
                onClick={() => {
                  window.requestAnimationFrame(() => setMobileOpen(false));
                }}
              >
                Analyze my LLM costs
              </LinkButton>
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}

