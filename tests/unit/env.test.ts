import { describe, expect, it } from "vitest";
import { parsePublicEnv, parseServerEnv } from "@/lib/validation/env";
import { assertServerContext } from "@/lib/security/env-guard";

describe("Environment validation", () => {
  it("applies safe defaults for public environment variables", () => {
    const parsed = parsePublicEnv({});
    expect(parsed.NEXT_PUBLIC_APP_URL).toBe("http://localhost:3000");
    expect(parsed.NEXT_PUBLIC_SUPABASE_URL).toBeUndefined();
  });

  it("rejects invalid public application URLs", () => {
    expect(() =>
      parsePublicEnv({ NEXT_PUBLIC_APP_URL: "not-a-valid-url" }),
    ).toThrow();
  });

  it("applies bounded defaults for server rate limiting and LLM budget", () => {
    const parsed = parseServerEnv({});
    expect(parsed.LLM_PROVIDER).toBe("openai");
    expect(parsed.LLM_DAILY_BUDGET_USD).toBe(5);
    expect(parsed.LLM_REQUEST_TIMEOUT_MS).toBe(15000);
    expect(parsed.RATE_LIMIT_WINDOW_SECONDS).toBe(60);
    expect(parsed.RATE_LIMIT_MAX_REQUESTS).toBe(10);
  });

  it("rejects negative daily LLM budgets", () => {
    expect(() =>
      parseServerEnv({ LLM_DAILY_BUDGET_USD: "-1" }),
    ).toThrow();
  });

  it("blocks server env access when a browser window is simulated", () => {
    expect(() => assertServerContext("test")).toThrow(
      /Security violation/,
    );
  });
});
