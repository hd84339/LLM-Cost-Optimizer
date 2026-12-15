import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ResultsDashboard } from "@/components/features/results/ResultsDashboard";
import {
  WORKLOAD_STORAGE_KEY,
  WORKLOAD_STORAGE_VERSION,
} from "@/lib/persistence/workload-storage";
import type { WorkloadLine } from "@/types";

function seedStoredWorkloads(workloads: readonly WorkloadLine[]) {
  window.localStorage.setItem(
    WORKLOAD_STORAGE_KEY,
    JSON.stringify({
      version: WORKLOAD_STORAGE_VERSION,
      activeWorkloadId: workloads[0]?.id ?? null,
      workloads,
    }),
  );
}

describe("ResultsDashboard UI, Meterline conversion logic, and Lead Capture", () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.restoreAllMocks();
  });

  it("renders high-savings Meterline CTA when savings exceed $1,000 and submits lead form", async () => {
    seedStoredWorkloads([
      {
        id: "wl_high_spend",
        label: "Enterprise RAG assistant",
        provider: "openai",
        modelId: "gpt-6.2-astra",
        monthlyRequests: 1_500_000,
        avgInputTokens: 3000,
        avgOutputTokens: 600,
        taskType: "rag_qa",
        qualityRequirement: "good_enough",
        repeatedPrefixSharePct: 50,
        batchEligibleSharePct: 0,
        updatedAt: "2026-12-15T00:00:00.000Z",
      },
    ]);

    const mockFetch = vi.fn<typeof fetch>().mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          publicSlug: "report_slug_0123456789abcdef",
          reportPath: "/report/report_slug_0123456789abcdef",
          reportUrl: "http://localhost:3000/report/report_slug_0123456789abcdef",
          storageMode: "local_ephemeral",
          emailStatus: "not_configured",
          emailSent: false,
          emailMessage: "Shareable URL generated.",
        }),
        { status: 201 },
      ),
    );
    vi.stubGlobal("fetch", mockFetch);

    render(<ResultsDashboard />);

    expect(
      await screen.findByText(/High-Impact Savings Opportunity/i),
    ).toBeInTheDocument();
    expect(screen.getByText(/Current monthly spend/i)).toBeInTheDocument();
    expect(screen.getByText(/Enterprise RAG assistant/i)).toBeInTheDocument();

    const user = userEvent.setup();

    await user.click(
      screen.getByRole("button", { name: /Generate shareable report/i }),
    );
    expect(
      await screen.findByText(/Enter a valid email address/i),
    ).toBeInTheDocument();

    await user.type(
      screen.getByLabelText(/Work email/i),
      "architect@company.com",
    );
    await user.click(
      screen.getByRole("button", { name: /Generate shareable report/i }),
    );

    await waitFor(() => {
      expect(
        screen.getByText(/Optimization report generated/i),
      ).toBeInTheDocument();
    });

    expect(
      screen.getByText("/report/report_slug_0123456789abcdef"),
    ).toBeInTheDocument();
  });

  it("displays an honest low-savings assessment and price-drop alert form when savings < $50", async () => {
    seedStoredWorkloads([
      {
        id: "wl_low_spend",
        label: "Small internal classifier",
        provider: "openai",
        modelId: "gpt-6-luna",
        monthlyRequests: 1000,
        avgInputTokens: 300,
        avgOutputTokens: 50,
        taskType: "classification_extraction",
        qualityRequirement: "cheapest_that_works",
        repeatedPrefixSharePct: 0,
        batchEligibleSharePct: 0,
        updatedAt: "2026-12-15T00:00:00.000Z",
      },
    ]);

    const mockFetch = vi.fn<typeof fetch>().mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          subscribed: true,
          storageMode: "local_ephemeral",
          message: "Alert preference recorded.",
        }),
        { status: 201 },
      ),
    );
    vi.stubGlobal("fetch", mockFetch);

    render(<ResultsDashboard />);

    expect(
      await screen.findByText(/Your workloads are already close to cost-optimal/i),
    ).toBeInTheDocument();

    const user = userEvent.setup();
    await user.type(
      screen.getByLabelText(/Work email for price-drop alerts/i),
      "watcher@startup.io",
    );
    await user.click(
      screen.getByRole("button", { name: /Notify me on price drops/i }),
    );

    await waitFor(() => {
      expect(
        screen.getByText(/Alert preference recorded/i),
      ).toBeInTheDocument();
    });
  });
});
