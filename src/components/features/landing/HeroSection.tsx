import { ArrowRight, BarChart3, CheckCircle2, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/shared/Badge";
import { LinkButton } from "@/components/shared/Button";
import { Card, CardContent } from "@/components/shared/Card";

const ILLUSTRATIVE_SNAPSHOT = [
  {
    lever: "Prompt caching on static system context",
    reduction: "-$3,420/mo",
  },
  {
    lever: "Balanced-tier model routing for extraction",
    reduction: "-$4,180/mo",
  },
  {
    lever: "Async batch window for nightly evals",
    reduction: "-$1,950/mo",
  },
] as const;

export function HeroSection() {
  return (
    <section
      aria-labelledby="hero-heading"
      className="border-b border-slate-800/70 bg-[#060b18] py-16 sm:py-24"
    >
      <div className="mx-auto grid w-full max-w-6xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
        <div className="lg:col-span-7">
          <Badge variant="accent">
            Meterline &middot; LLM Cost Intelligence
          </Badge>

          <h1
            id="hero-heading"
            className="mt-5 text-4xl font-semibold tracking-tight text-slate-50 sm:text-5xl lg:leading-[1.1]"
          >
            Optimize your AI spend.{" "}
            <span className="text-blue-400">Keep your intelligence.</span>
          </h1>

          <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
            TokenWise turns multi-provider LLM usage into deterministic cost
            models. Identify safe model downgrades, prompt caching gains, batch
            windows, intelligent routing, and committed-capacity discounts
            without sacrificing output quality.
          </p>

          <div className="mt-8 flex flex-col gap-3.5 sm:flex-row sm:items-center">
            <LinkButton href="/analyze" variant="primary" size="lg">
              Analyze my LLM costs
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </LinkButton>
            <LinkButton href="#how-it-works" variant="secondary" size="lg">
              See how it works
            </LinkButton>
          </div>

          <dl className="mt-10 grid grid-cols-1 gap-4 border-t border-slate-800/80 pt-8 sm:grid-cols-3">
            <div className="flex items-start gap-2.5">
              <CheckCircle2
                className="mt-0.5 h-4 w-4 shrink-0 text-blue-400"
                aria-hidden="true"
              />
              <div>
                <dt className="text-sm font-medium text-slate-100">
                  Deterministic math
                </dt>
                <dd className="mt-0.5 text-xs text-slate-400">
                  Prices and discounts come strictly from verified registries.
                </dd>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <ShieldCheck
                className="mt-0.5 h-4 w-4 shrink-0 text-blue-400"
                aria-hidden="true"
              />
              <div>
                <dt className="text-sm font-medium text-slate-100">
                  Quality-tier guardrails
                </dt>
                <dd className="mt-0.5 text-xs text-slate-400">
                  Recommendations stay constrained by documented task tiers.
                </dd>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <BarChart3
                className="mt-0.5 h-4 w-4 shrink-0 text-blue-400"
                aria-hidden="true"
              />
              <div>
                <dt className="text-sm font-medium text-slate-100">
                  Multi-provider scope
                </dt>
                <dd className="mt-0.5 text-xs text-slate-400">
                  Model OpenAI, Anthropic, Google, and custom APIs together.
                </dd>
              </div>
            </div>
          </dl>
        </div>

        <div className="lg:col-span-5">
          <Card elevated className="overflow-hidden border-slate-800">
            <div className="flex items-center justify-between border-b border-slate-800 bg-[#0b1224] px-5 py-3.5">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                Workload Optimization Snapshot
              </span>
              <Badge variant="illustrative">Illustrative Sample</Badge>
            </div>
            <CardContent className="p-5 sm:p-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="rounded-lg border border-slate-800/90 bg-[#060b18] p-4">
                  <p className="text-xs font-medium text-slate-400">
                    Current baseline
                  </p>
                  <p className="mt-1.5 font-mono text-2xl font-semibold tabular-nums text-slate-100">
                    $18,400
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    per month (sample)
                  </p>
                </div>
                <div className="rounded-lg border border-blue-500/30 bg-blue-500/8 p-4">
                  <p className="text-xs font-medium text-blue-300">
                    Optimized target
                  </p>
                  <p className="mt-1.5 font-mono text-2xl font-semibold tabular-nums text-white">
                    $8,850
                  </p>
                  <p className="mt-1 text-xs font-medium text-emerald-400">
                    -51.9% projected
                  </p>
                </div>
              </div>

              <div className="mt-5 space-y-2.5">
                {ILLUSTRATIVE_SNAPSHOT.map((item) => (
                  <div
                    key={item.lever}
                    className="flex items-center justify-between gap-3 rounded-lg border border-slate-800/80 bg-[#060b18]/70 px-3.5 py-2.5 text-xs"
                  >
                    <span className="text-slate-300">{item.lever}</span>
                    <span className="shrink-0 font-mono font-semibold tabular-nums text-emerald-400">
                      {item.reduction}
                    </span>
                  </div>
                ))}
              </div>

              <p className="mt-4 text-xs leading-relaxed text-slate-400">
                Sample workload scenario for layout preview only. Run an analysis
                to evaluate your actual traffic and provider mix.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
}

