import { assertServerContext } from "@/lib/security/env-guard";

interface RateBucket {
  count: number;
  resetAtMs: number;
}

interface DailyBudgetLedger {
  utcDay: string;
  spentUsd: number;
}

const rateBuckets = new Map<string, RateBucket>();
let budgetLedger: DailyBudgetLedger = {
  utcDay: new Date().toISOString().slice(0, 10),
  spentUsd: 0,
};

/**
 * Conservative upper-bound estimated cost per extraction call (USD) used to
 * enforce the daily API budget cap before provider token billing arrives.
 */
export const ESTIMATED_EXTRACTION_CALL_COST_USD = 0.005;

export function checkAndConsumeRateLimit(options: {
  readonly clientKey: string;
  readonly windowSeconds: number;
  readonly maxRequests: number;
  readonly nowMs?: number;
}): { readonly allowed: boolean; readonly retryAfterSeconds: number } {
  assertServerContext("AI rate limiter");
  const now = options.nowMs ?? Date.now();
  const windowMs = options.windowSeconds * 1000;
  const existing = rateBuckets.get(options.clientKey);

  if (!existing || now >= existing.resetAtMs) {
    rateBuckets.set(options.clientKey, {
      count: 1,
      resetAtMs: now + windowMs,
    });
    return { allowed: true, retryAfterSeconds: 0 };
  }

  if (existing.count >= options.maxRequests) {
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((existing.resetAtMs - now) / 1000),
    );
    return { allowed: false, retryAfterSeconds };
  }

  existing.count += 1;
  return { allowed: true, retryAfterSeconds: 0 };
}

export function checkAndReserveDailyBudget(options: {
  readonly dailyBudgetUsd: number;
  readonly estimatedCallCostUsd?: number;
  readonly nowDate?: Date;
}): { readonly allowed: boolean; readonly remainingUsd: number } {
  assertServerContext("AI daily budget tracker");
  const today = (options.nowDate ?? new Date()).toISOString().slice(0, 10);
  if (budgetLedger.utcDay !== today) {
    budgetLedger = { utcDay: today, spentUsd: 0 };
  }

  const cost = options.estimatedCallCostUsd ?? ESTIMATED_EXTRACTION_CALL_COST_USD;
  if (options.dailyBudgetUsd <= 0 || budgetLedger.spentUsd + cost > options.dailyBudgetUsd) {
    return {
      allowed: false,
      remainingUsd: Math.max(0, options.dailyBudgetUsd - budgetLedger.spentUsd),
    };
  }

  budgetLedger.spentUsd += cost;
  return {
    allowed: true,
    remainingUsd: Math.max(0, options.dailyBudgetUsd - budgetLedger.spentUsd),
  };
}

export function resetAiGuardrailsForTests(): void {
  rateBuckets.clear();
  budgetLedger = {
    utcDay: new Date().toISOString().slice(0, 10),
    spentUsd: 0,
  };
}
