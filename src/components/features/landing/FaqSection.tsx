"use client";

import { ChevronDown } from "lucide-react";
import { useState } from "react";
import { SectionContainer } from "@/components/shared/SectionContainer";
import { cn } from "@/lib/utils";

const FAQ_ITEMS = [
  {
    id: "math-determinism",
    question: "How does TokenWise calculate cost savings?",
    answer:
      "All calculations run inside a deterministic TypeScript engine backed by structured provider pricing registries. An LLM is never used to compute token math, discounts, or final recommendations.",
  },
  {
    id: "quality-tiers",
    question: "Will model downgrade recommendations hurt output quality?",
    answer:
      "TokenWise evaluates workload complexity against documented quality tiers (frontier, balanced, efficient). Tasks requiring frontier reasoning stay constrained so downgrades are only surfaced where capability tiers align.",
  },
  {
    id: "manual-fallback",
    question: "Can I configure workloads without using plain-English AI intake?",
    answer:
      "Yes. Structured manual configuration is a first-class workflow. Even if AI extraction is unavailable or reaches rate limits, you can enter or adjust every workload parameter directly.",
  },
  {
    id: "overlapping-discounts",
    question: "How are overlapping optimizations like caching and batching handled?",
    answer:
      "Levers are evaluated in a defined order against remaining eligible token spend rather than naively adding percentages together, preventing inflated savings projections.",
  },
  {
    id: "data-privacy",
    question: "Do I need to share API keys or production user prompts?",
    answer:
      "No. TokenWise analyzes token counts, call volume, latency tolerance, and workload characteristics. You never enter provider API keys or customer prompt logs.",
  },
] as const;

export function FaqSection() {
  const [openId, setOpenId] = useState<string | null>(FAQ_ITEMS[0].id);

  return (
    <SectionContainer
      id="faq"
      className="border-b-0"
      eyebrow="FAQ"
      title="Common engineering & architecture questions"
      description="Clear answers on deterministic pricing, quality constraints, and security boundaries."
    >
      <div className="divide-y divide-slate-800 rounded-xl border border-slate-800 bg-[#0b1224]">
        {FAQ_ITEMS.map((item) => {
          const isOpen = openId === item.id;
          const panelId = `faq-panel-${item.id}`;
          const buttonId = `faq-button-${item.id}`;

          return (
            <div key={item.id}>
              <h3>
                <button
                  id={buttonId}
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => setOpenId(isOpen ? null : item.id)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold text-slate-100 transition-colors hover:bg-slate-900/60 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-blue-400 sm:px-6 sm:py-5 sm:text-base"
                >
                  <span>{item.question}</span>
                  <ChevronDown
                    aria-hidden="true"
                    className={cn(
                      "h-4 w-4 shrink-0 text-slate-400 transition-transform",
                      isOpen && "rotate-180 text-blue-400",
                    )}
                  />
                </button>
              </h3>
              <div
                id={panelId}
                role="region"
                aria-labelledby={buttonId}
                hidden={!isOpen}
                className="px-5 pb-5 text-sm leading-relaxed text-slate-300 sm:px-6"
              >
                {item.answer}
              </div>
            </div>
          );
        })}
      </div>
    </SectionContainer>
  );
}

