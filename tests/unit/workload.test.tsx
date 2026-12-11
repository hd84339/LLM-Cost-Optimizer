import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { WorkloadWorkspace } from "@/components/features/workload/WorkloadWorkspace";
import {
  getModelsForProvider,
  PROVIDERS,
} from "@/lib/models/registry";
import {
  loadWorkloadsState,
  saveWorkloadsState,
  WORKLOAD_STORAGE_KEY,
  type StorageLike,
} from "@/lib/persistence/workload-storage";
import {
  createDefaultWorkload,
  workloadInputSchema,
} from "@/lib/validation/workload";

function createMemoryStorage(initial: Record<string, string> = {}): StorageLike {
  const store = new Map<string, string>(Object.entries(initial));
  return {
    getItem: (key) => store.get(key) ?? null,
    setItem: (key, value) => {
      store.set(key, value);
    },
    removeItem: (key) => {
      store.delete(key);
    },
  };
}

describe("Provider/model registry and workload validation", () => {
  it("covers all 6 required providers with flagship, mid-tier, and smallest models", () => {
    const providerIds = PROVIDERS.map((p) => p.id);
    expect(providerIds).toEqual(
      expect.arrayContaining([
        "openai",
        "anthropic",
        "google",
        "mistral",
        "deepseek",
        "groq",
      ]),
    );

    for (const provider of PROVIDERS) {
      const models = getModelsForProvider(provider.id);
      const tiers = new Set(models.map((m) => m.tier));
      expect(tiers.has("flagship")).toBe(true);
      expect(tiers.has("mid-tier")).toBe(true);
      expect(tiers.has("smallest")).toBe(true);
    }
  });

  it("accepts valid workload data", () => {
    const valid = workloadInputSchema.safeParse({
      label: "Support triage",
      provider: "anthropic",
      modelId: "claude-sonnet-5-5",
      monthlyRequests: 50000,
      avgInputTokens: 900,
      avgOutputTokens: 250,
      taskType: "classification_extraction",
      qualityRequirement: "good_enough",
      repeatedPrefixSharePct: 40,
      batchEligibleSharePct: 15,
    });

    expect(valid.success).toBe(true);
  });

  it("rejects negative numbers and unsupported task or quality values", () => {
    const negativeResult = workloadInputSchema.safeParse({
      label: "Invalid volume",
      provider: "openai",
      modelId: "gpt-6.2-sol",
      monthlyRequests: -10,
      avgInputTokens: -1,
      avgOutputTokens: 100,
      taskType: "unknown_task",
      qualityRequirement: "ultra",
      repeatedPrefixSharePct: 10,
      batchEligibleSharePct: 10,
    });

    expect(negativeResult.success).toBe(false);
    if (!negativeResult.success) {
      const paths = negativeResult.error.issues.map((i) => i.path.join("."));
      expect(paths).toContain("monthlyRequests");
      expect(paths).toContain("avgInputTokens");
      expect(paths).toContain("taskType");
      expect(paths).toContain("qualityRequirement");
    }
  });

  it("rejects percentage values outside 0-100", () => {
    const outOfRange = workloadInputSchema.safeParse({
      label: "Bad shares",
      provider: "google",
      modelId: "gemini-4-hydrogen",
      monthlyRequests: 1000,
      avgInputTokens: 500,
      avgOutputTokens: 150,
      taskType: "chat",
      qualityRequirement: "good_enough",
      repeatedPrefixSharePct: 101,
      batchEligibleSharePct: -5,
    });

    expect(outOfRange.success).toBe(false);
    if (!outOfRange.success) {
      const paths = outOfRange.error.issues.map((i) => i.path.join("."));
      expect(paths).toContain("repeatedPrefixSharePct");
      expect(paths).toContain("batchEligibleSharePct");
    }
  });

  it("rejects provider and model mismatch", () => {
    const mismatch = workloadInputSchema.safeParse({
      label: "Cross-provider mismatch",
      provider: "anthropic",
      modelId: "gpt-6.2-astra",
      monthlyRequests: 1000,
      avgInputTokens: 500,
      avgOutputTokens: 150,
      taskType: "chat",
      qualityRequirement: "must_stay_frontier",
      repeatedPrefixSharePct: 0,
      batchEligibleSharePct: 0,
    });

    expect(mismatch.success).toBe(false);
    if (!mismatch.success) {
      expect(mismatch.error.issues[0]?.path).toEqual(["modelId"]);
      expect(mismatch.error.issues[0]?.message).toMatch(
        /does not belong to the chosen provider/i,
      );
    }
  });
});

describe("Workload persistence layer", () => {
  it("saves and restores valid workload state", () => {
    const storage = createMemoryStorage();
    const first = createDefaultWorkload({
      id: "wl_first",
      label: "Customer RAG",
      provider: "deepseek",
      modelId: "deepseek-chat",
      monthlyRequests: 250000,
    });
    const second = createDefaultWorkload({
      id: "wl_second",
      label: "Code assistant",
      provider: "groq",
      modelId: "llama-3.3-70b-versatile",
      monthlyRequests: 40000,
    });

    const saved = saveWorkloadsState(
      { workloads: [first, second], activeWorkloadId: "wl_second" },
      storage,
    );
    expect(saved).toBe(true);

    const loaded = loadWorkloadsState(storage);
    expect(loaded.recoveredFromCorruption).toBe(false);
    expect(loaded.workloads).toHaveLength(2);
    expect(loaded.activeWorkloadId).toBe("wl_second");
    expect(loaded.workloads[0]?.modelId).toBe("deepseek-chat");
    expect(loaded.workloads[1]?.provider).toBe("groq");
  });

  it("recovers safely without crashing when localStorage contains malformed JSON or invalid schema", () => {
    const badJsonStorage = createMemoryStorage({
      [WORKLOAD_STORAGE_KEY]: "{not-valid-json",
    });
    const recoveredJson = loadWorkloadsState(badJsonStorage);
    expect(recoveredJson.recoveredFromCorruption).toBe(true);
    expect(recoveredJson.workloads).toHaveLength(1);

    const wrongVersionStorage = createMemoryStorage({
      [WORKLOAD_STORAGE_KEY]: JSON.stringify({
        version: 99,
        workloads: [{ invalid: true }],
      }),
    });
    const recoveredVersion = loadWorkloadsState(wrongVersionStorage);
    expect(recoveredVersion.recoveredFromCorruption).toBe(true);
    expect(recoveredVersion.workloads).toHaveLength(1);
  });
});

describe("WorkloadWorkspace interactive management", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("adds separate workloads, removes only the selected record, and restores saved state on remount", async () => {
    const user = userEvent.setup();
    const { unmount } = render(<WorkloadWorkspace />);

    await waitFor(() => {
      expect(screen.getByLabelText(/Workload name/i)).toBeInTheDocument();
    });

    // Add a second workload line
    await user.click(screen.getByRole("button", { name: "Add workload" }));

    const nameInput = screen.getByLabelText(/Workload name/i);
    await user.clear(nameInput);
    await user.type(nameInput, "Nightly Summarizer");

    const providerSelect = screen.getByLabelText(/^Provider$/i);
    await user.selectOptions(providerSelect, "mistral");

    const modelSelect = screen.getByLabelText(/^Model$/i);
    await user.selectOptions(modelSelect, "mistral-small-latest");

    await user.click(screen.getByRole("button", { name: /Save workload/i }));

    await waitFor(() => {
      expect(screen.getByText("Saved locally")).toBeInTheDocument();
    });

    // Add a third workload line, then remove only the first one
    await user.click(screen.getByRole("button", { name: "Add workload" }));
    expect(screen.getByText(/3 workload lines/i)).toBeInTheDocument();

    await user.click(
      screen.getByRole("button", { name: /Remove Primary chat workload/i }),
    );
    expect(screen.getByText(/2 workload lines/i)).toBeInTheDocument();
    expect(screen.getAllByText(/Nightly Summarizer/i).length).toBeGreaterThan(
      0,
    );

    // Remount to simulate reload and verify persisted state restoration
    unmount();
    render(<WorkloadWorkspace />);

    await waitFor(() => {
      expect(screen.getByText(/2 workload lines/i)).toBeInTheDocument();
    });
    expect(screen.getAllByText(/Nightly Summarizer/i).length).toBeGreaterThan(
      0,
    );
  });
});
