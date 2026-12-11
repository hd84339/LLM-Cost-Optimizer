import { z } from "zod";

/**
 * Public environment variables safe for client-side exposure (`NEXT_PUBLIC_*`).
 */
export const publicEnvSchema = z.object({
  NEXT_PUBLIC_APP_URL: z
    .string()
    .url()
    .default("http://localhost:3000"),
  NEXT_PUBLIC_SUPABASE_URL: z.string().url().optional(),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(1).optional(),
});

/**
 * Server-only environment variables. Must never be exposed to browser bundles.
 */
export const serverEnvSchema = z.object({
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1).optional(),
  LLM_PROVIDER: z.enum(["openai", "anthropic", "google"]).default("openai"),
  LLM_API_KEY: z.string().min(1).optional(),
  LLM_EXTRACTION_MODEL: z.string().min(1).default("gpt-4.1-nano"),
  LLM_BASE_URL: z.string().url().optional().or(z.literal("")),
  LLM_DAILY_BUDGET_USD: z.coerce.number().nonnegative().default(5),
  LLM_REQUEST_TIMEOUT_MS: z.coerce.number().int().positive().max(60000).default(15000),
  LLM_MAX_INPUT_CHARS: z.coerce.number().int().min(200).max(10000).default(4000),
  RESEND_API_KEY: z.string().min(1).optional(),
  RESEND_FROM_EMAIL: z.string().min(1).optional(),
  RATE_LIMIT_WINDOW_SECONDS: z.coerce.number().int().positive().default(60),
  RATE_LIMIT_MAX_REQUESTS: z.coerce.number().int().positive().default(10),
  RATE_LIMIT_REDIS_URL: z.string().url().optional().or(z.literal("")),
  RATE_LIMIT_REDIS_TOKEN: z.string().optional(),
});

export type PublicEnv = z.infer<typeof publicEnvSchema>;
export type ServerEnv = z.infer<typeof serverEnvSchema>;

function normalizeEmptyStrings(
  source: Record<string, string | undefined>,
): Record<string, string | undefined> {
  const result: Record<string, string | undefined> = {};
  for (const [key, value] of Object.entries(source)) {
    result[key] = value === "" ? undefined : value;
  }
  return result;
}

export function parsePublicEnv(
  source: Record<string, string | undefined> = process.env,
): PublicEnv {
  return publicEnvSchema.parse(normalizeEmptyStrings(source));
}

export function parseServerEnv(
  source: Record<string, string | undefined> = process.env,
): ServerEnv {
  return serverEnvSchema.parse(normalizeEmptyStrings(source));
}
