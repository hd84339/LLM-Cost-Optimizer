import {
  parsePublicEnv,
  parseServerEnv,
  type PublicEnv,
  type ServerEnv,
} from "@/lib/validation/env";

/**
 * Guards server-only environment reads so credentials are never accessed
 * inside browser execution contexts.
 */
export function assertServerContext(contextName = "server configuration"): void {
  if (typeof window !== "undefined") {
    throw new Error(
      `Security violation: attempted to access ${contextName} from a browser context.`,
    );
  }
}

export function getPublicEnv(): PublicEnv {
  return parsePublicEnv({
    NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  });
}

export function getServerEnv(): ServerEnv {
  assertServerContext("server environment variables");
  return parseServerEnv(process.env);
}
