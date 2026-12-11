import Link from "next/link";

const PRODUCT_LINKS = [
  { href: "/analyze", label: "Analyze my LLM costs" },
  { href: "/#how-it-works", label: "How it works" },
  { href: "/#capabilities", label: "Optimization capabilities" },
  { href: "/#sample-report", label: "Illustrative report" },
] as const;

const TRUST_LINKS = [
  { href: "/#providers", label: "Supported providers" },
  { href: "/#security", label: "Privacy & security" },
  { href: "/#faq", label: "Frequently asked questions" },
] as const;

export function Footer() {
  return (
    <footer className="border-t border-slate-800/80 bg-[#050914]">
      <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2">
              <span className="text-base font-semibold tracking-tight text-slate-50">
                TokenWise
              </span>
              <span className="rounded border border-slate-800 bg-slate-900 px-2 py-0.5 text-xs text-slate-400">
                Meterline
              </span>
            </div>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-400">
              Optimize your AI spend. Keep your intelligence. Deterministic LLM
              cost intelligence and optimization workflows built for engineering
              teams.
            </p>
            <p className="mt-4 text-xs text-slate-500">
              Landing page figures are illustrative samples only. Live pricing
              registries and deterministic cost calculations run in the analysis
              engine.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
              Product
            </h3>
            <ul className="mt-3 space-y-2.5">
              {PRODUCT_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-sm text-slate-400 transition-colors hover:text-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
              Architecture & Trust
            </h3>
            <ul className="mt-3 space-y-2.5">
              {TRUST_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-sm text-slate-400 transition-colors hover:text-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-slate-800/80 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center">
          <p>&copy; {new Date().getFullYear()} Meterline. TokenWise Platform.</p>
          <p>Deterministic pricing modeling &middot; Built with Next.js App Router</p>
        </div>
      </div>
    </footer>
  );
}

