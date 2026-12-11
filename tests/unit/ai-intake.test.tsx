import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { WorkloadWorkspace } from "@/components/features/workload/WorkloadWorkspace";

describe("Plain-English AI intake UI review and manual fallback", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("requires filling missing fields, allows editing before confirmation, and adds confirmed entries to Phase 2 workspace", async () => {
    const user = userEvent.setup();

    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          workloads: [
            {
              tempId: "ai_draft_1",
              label: { value: "Support Chat AI", status: "inferred" },
              provider: { value: "openai", status: "inferred" },
              modelId: { value: "gpt-6-luna", status: "explicit" },
              monthlyRequests: { value: 100000, status: "explicit" },
              avgInputTokens: { value: 2000, status: "explicit" },
              avgOutputTokens: { value: 500, status: "explicit" },
              taskType: { value: "chat", status: "inferred" },
              qualityRequirement: { value: "good_enough", status: "inferred" },
              repeatedPrefixSharePct: { value: 40, status: "explicit" },
              batchEligibleSharePct: { value: null, status: "missing" },
              warnings: [],
            },
          ],
          globalWarnings: [],
          providerUsed: "openai",
          modelUsed: "gpt-4.1-nano",
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      ),
    );

    render(<WorkloadWorkspace />);

    await waitFor(() => {
      expect(screen.getByText(/Use example description/i)).toBeInTheDocument();
    });

    await user.click(
      screen.getByRole("button", { name: /Use example description/i }),
    );
    await user.click(screen.getByRole("button", { name: /Analyze workload/i }));

    await waitFor(() => {
      expect(
        screen.getByText(/Review extracted workloads \(1\)/i),
      ).toBeInTheDocument();
    });

    // Attempt confirming while batch-eligible share is still missing -> blocked by Zod
    await user.click(
      screen.getByRole("button", { name: /Confirm & add to workloads/i }),
    );

    await waitFor(() => {
      expect(
        screen.getByText(/Enter a percentage between 0 and 100/i),
      ).toBeInTheDocument();
    });

    // User edits label and fills missing batch share before confirming
    const reviewNameInput = screen.getByLabelText(/Workload name/i, {
      selector: "#ai-label-ai_draft_1",
    });
    await user.clear(reviewNameInput);
    await user.type(reviewNameInput, "Reviewed Support Chat");

    const batchInput = screen.getByLabelText(/Batch-eligible share/i, {
      selector: "#ai-batch-ai_draft_1",
    });
    await user.type(batchInput, "10");

    await user.click(
      screen.getByRole("button", { name: /Confirm & add to workloads/i }),
    );

    await waitFor(() => {
      expect(
        screen.getByText(
          /Added "Reviewed Support Chat" to your workload workspace/i,
        ),
      ).toBeInTheDocument();
    });

    // Verify added to Phase 2 workload list (starter + newly confirmed = 2)
    expect(screen.getByText(/2 workload lines/i)).toBeInTheDocument();
  });

  it("keeps Phase 2 manual workload creation functional when AI extraction returns an error", async () => {
    const user = userEvent.setup();

    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          error:
            "AI workload extraction is not configured on this server yet. You can add and edit workloads manually below.",
          code: "MISSING_API_KEY",
          fallbackToManual: true,
        }),
        { status: 503, headers: { "Content-Type": "application/json" } },
      ),
    );

    render(<WorkloadWorkspace />);

    await waitFor(() => {
      expect(screen.getByText(/Use example description/i)).toBeInTheDocument();
    });

    await user.click(
      screen.getByRole("button", { name: /Use example description/i }),
    );
    await user.click(screen.getByRole("button", { name: /Analyze workload/i }));

    await waitFor(() => {
      expect(
        screen.getByText(/AI workload extraction is not configured/i),
      ).toBeInTheDocument();
    });

    // Manual workload creation still works independently
    await user.click(screen.getByRole("button", { name: "Add workload" }));
    expect(screen.getByText(/2 workload lines/i)).toBeInTheDocument();
  });
});
