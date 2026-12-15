import { randomBytes } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { PortfolioOptimizationSummary } from "@/lib/cost-engine/types";
import { assertServerContext, getPublicEnv, getServerEnv } from "@/lib/security/env-guard";
import { publicSlugSchema } from "@/lib/validation/lead";
import type { LlmProviderId, WorkloadLine } from "@/types";

export interface PublicReportData {
  readonly slug: string;
  readonly title: string;
  readonly createdAt: string;
  readonly includeMeterlineDiscount: boolean;
  readonly summary: PortfolioOptimizationSummary;
  readonly storageMode: "supabase" | "local_ephemeral";
}

interface StoredLocalState {
  reports: Record<string, PublicReportData>;
  leads: Array<{
    reportSlug: string;
    email: string;
    companyName?: string;
    role?: string;
    monthlySpendBand?: string;
    createdAt: string;
  }>;
  alerts: Array<{
    email: string;
    provider?: string;
    modelId?: string;
    reportSlug?: string;
    createdAt: string;
  }>;
}

const LOCAL_STORE_PATH = path.join(os.tmpdir(), "tokenwise-ephemeral-store.json");

const PLACEHOLDER_VALUES = new Set([
  "https://your-project-ref.supabase.co",
  "your-supabase-anon-key",
  "your-supabase-service-role-key",
]);

function isConfiguredValue(value: string | undefined): value is string {
  if (!value) {
    return false;
  }
  const trimmed = value.trim();
  return trimmed.length > 0 && !PLACEHOLDER_VALUES.has(trimmed);
}

export function isSupabaseConfigured(): boolean {
  assertServerContext("Supabase configuration check");
  const pub = getPublicEnv();
  const srv = getServerEnv();
  return (
    isConfiguredValue(pub.NEXT_PUBLIC_SUPABASE_URL) &&
    isConfiguredValue(srv.SUPABASE_SERVICE_ROLE_KEY)
  );
}

function getSupabaseAdminClient(): SupabaseClient | null {
  assertServerContext("Supabase service client");
  const pub = getPublicEnv();
  const srv = getServerEnv();

  if (
    !isConfiguredValue(pub.NEXT_PUBLIC_SUPABASE_URL) ||
    !isConfiguredValue(srv.SUPABASE_SERVICE_ROLE_KEY)
  ) {
    return null;
  }

  return createClient(pub.NEXT_PUBLIC_SUPABASE_URL, srv.SUPABASE_SERVICE_ROLE_KEY, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

function readLocalStore(): StoredLocalState {
  try {
    if (!fs.existsSync(LOCAL_STORE_PATH)) {
      return { reports: {}, leads: [], alerts: [] };
    }
    const raw = fs.readFileSync(LOCAL_STORE_PATH, "utf8");
    const parsed = JSON.parse(raw) as Partial<StoredLocalState>;
    return {
      reports: parsed.reports ?? {},
      leads: Array.isArray(parsed.leads) ? parsed.leads : [],
      alerts: Array.isArray(parsed.alerts) ? parsed.alerts : [],
    };
  } catch {
    return { reports: {}, leads: [], alerts: [] };
  }
}

function writeLocalStore(state: StoredLocalState): void {
  try {
    fs.writeFileSync(LOCAL_STORE_PATH, JSON.stringify(state), "utf8");
  } catch {
    // Ignore ephemeral tmp write failures in read-only environments.
  }
}

export function generatePublicSlug(): string {
  return randomBytes(18).toString("base64url");
}

export interface SaveReportWithLeadInput {
  readonly title?: string;
  readonly includeMeterlineDiscount: boolean;
  readonly workloads: readonly WorkloadLine[];
  readonly summary: PortfolioOptimizationSummary;
  readonly lead: {
    readonly email: string;
    readonly companyName?: string;
    readonly role?: string;
    readonly monthlySpendBand?: string;
  };
}

export interface SaveReportWithLeadResult {
  readonly reportId: string;
  readonly publicSlug: string;
  readonly storageMode: "supabase" | "local_ephemeral";
}

export async function saveReportWithLead(
  input: SaveReportWithLeadInput,
): Promise<SaveReportWithLeadResult> {
  assertServerContext("saveReportWithLead");

  const publicSlug = generatePublicSlug();
  const title = input.title?.trim() || "TokenWise Optimization Report";
  const optimizedMonthly = input.includeMeterlineDiscount
    ? input.summary.optimizedWithMeterlineUsd
    : input.summary.optimizedBeforeMeterlineUsd;
  const monthlySavings = input.includeMeterlineDiscount
    ? input.summary.monthlyTotalSavingsWithMeterlineUsd
    : input.summary.monthlyDirectSavingsUsd;
  const annualSavings = input.includeMeterlineDiscount
    ? input.summary.annualTotalSavingsWithMeterlineUsd
    : input.summary.annualDirectSavingsUsd;
  const savingsPct = input.includeMeterlineDiscount
    ? input.summary.totalSavingsPctWithMeterline
    : input.summary.directSavingsPct;

  const supabase = getSupabaseAdminClient();
  if (supabase) {
    const { data: reportRow, error: reportError } = await supabase
      .from("reports")
      .insert({
        public_slug: publicSlug,
        title,
        include_meterline_discount: input.includeMeterlineDiscount,
        baseline_monthly_cost_usd: input.summary.baselineMonthlyCostUsd,
        optimized_monthly_cost_usd: optimizedMonthly,
        monthly_savings_usd: monthlySavings,
        annual_savings_usd: annualSavings,
        savings_pct: savingsPct,
        summary_json: input.summary,
      })
      .select("id, public_slug")
      .single();

    if (reportError || !reportRow) {
      throw new Error("Failed to persist report to Supabase.");
    }

    const workloadRows = input.workloads.map((wl) => {
      const result = input.summary.workloads.find(
        (r) => r.workloadId === wl.id,
      );
      return {
        report_id: reportRow.id,
        client_workload_id: wl.id,
        label: wl.label,
        provider: wl.provider,
        model_id: wl.modelId,
        monthly_requests: wl.monthlyRequests,
        avg_input_tokens: wl.avgInputTokens,
        avg_output_tokens: wl.avgOutputTokens,
        task_type: wl.taskType,
        quality_requirement: wl.qualityRequirement,
        repeated_prefix_share_pct: wl.repeatedPrefixSharePct,
        batch_eligible_share_pct: wl.batchEligibleSharePct,
        result_json: result ?? {},
      };
    });

    const { error: wlError } = await supabase
      .from("workload_lines")
      .insert(workloadRows);
    if (wlError) {
      throw new Error("Failed to persist workload lines to Supabase.");
    }

    const { error: leadError } = await supabase.from("leads").insert({
      report_id: reportRow.id,
      email: input.lead.email,
      company_name: input.lead.companyName || null,
      role: input.lead.role || null,
      monthly_spend_band: input.lead.monthlySpendBand || null,
      email_delivery_status: "pending",
    });

    if (leadError) {
      throw new Error("Failed to persist lead metadata to Supabase.");
    }

    return {
      reportId: reportRow.id,
      publicSlug: reportRow.public_slug,
      storageMode: "supabase",
    };
  }

  // Fallback ephemeral store when Supabase credentials are not configured locally.
  const store = readLocalStore();
  const createdAt = new Date().toISOString();
  store.reports[publicSlug] = {
    slug: publicSlug,
    title,
    createdAt,
    includeMeterlineDiscount: input.includeMeterlineDiscount,
    summary: input.summary,
    storageMode: "local_ephemeral",
  };
  store.leads.push({
    reportSlug: publicSlug,
    email: input.lead.email,
    companyName: input.lead.companyName,
    role: input.lead.role,
    monthlySpendBand: input.lead.monthlySpendBand,
    createdAt,
  });
  writeLocalStore(store);

  return {
    reportId: `local_${publicSlug}`,
    publicSlug,
    storageMode: "local_ephemeral",
  };
}

export async function updateLeadEmailStatus(options: {
  readonly reportId: string;
  readonly deliveryStatus: string;
}): Promise<void> {
  assertServerContext("updateLeadEmailStatus");
  const supabase = getSupabaseAdminClient();
  if (!supabase || options.reportId.startsWith("local_")) {
    return;
  }

  await supabase
    .from("leads")
    .update({ email_delivery_status: options.deliveryStatus })
    .eq("report_id", options.reportId);
}

/**
 * Fetches ONLY non-PII public report data by slug.
 * Never queries or returns lead emails, company names, or private records.
 */
export async function getPublicReportBySlug(
  rawSlug: string,
): Promise<PublicReportData | null> {
  assertServerContext("getPublicReportBySlug");
  const parsedSlug = publicSlugSchema.safeParse(rawSlug);
  if (!parsedSlug.success) {
    return null;
  }

  const slug = parsedSlug.data;
  const supabase = getSupabaseAdminClient();

  if (supabase) {
    const { data, error } = await supabase
      .from("reports")
      .select(
        "public_slug, title, include_meterline_discount, summary_json, created_at",
      )
      .eq("public_slug", slug)
      .single();

    if (!error && data) {
      return {
        slug: data.public_slug,
        title: data.title,
        createdAt: data.created_at,
        includeMeterlineDiscount: data.include_meterline_discount,
        summary: data.summary_json as PortfolioOptimizationSummary,
        storageMode: "supabase",
      };
    }
  }

  const store = readLocalStore();
  return store.reports[slug] ?? null;
}

export async function savePriceDropAlert(input: {
  readonly email: string;
  readonly provider?: LlmProviderId | "";
  readonly modelId?: string;
  readonly reportSlug?: string;
}): Promise<{ readonly storageMode: "supabase" | "local_ephemeral" }> {
  assertServerContext("savePriceDropAlert");
  const supabase = getSupabaseAdminClient();

  if (supabase) {
    let reportId: string | null = null;
    if (input.reportSlug) {
      const { data: reportRow } = await supabase
        .from("reports")
        .select("id")
        .eq("public_slug", input.reportSlug)
        .maybeSingle();
      reportId = reportRow?.id ?? null;
    }

    const { error } = await supabase.from("price_drop_alerts").insert({
      email: input.email,
      provider: input.provider || null,
      model_id: input.modelId || null,
      report_id: reportId,
    });

    if (error) {
      throw new Error("Failed to save price-drop alert subscription.");
    }

    return { storageMode: "supabase" };
  }

  const store = readLocalStore();
  store.alerts.push({
    email: input.email,
    provider: input.provider || undefined,
    modelId: input.modelId || undefined,
    reportSlug: input.reportSlug || undefined,
    createdAt: new Date().toISOString(),
  });
  writeLocalStore(store);

  return { storageMode: "local_ephemeral" };
}

export function clearLocalEphemeralStoreForTests(): void {
  try {
    if (fs.existsSync(LOCAL_STORE_PATH)) {
      fs.unlinkSync(LOCAL_STORE_PATH);
    }
  } catch {
    // Ignore cleanup errors.
  }
}
