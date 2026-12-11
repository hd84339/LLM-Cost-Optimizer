import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import HomePage from "@/app/page";
import AnalyzePlaceholderPage from "@/app/analyze/page";

describe("Phase 1 landing page and shell", () => {
  it("renders the TokenWise value proposition and primary CTA to /analyze", () => {
    render(<HomePage />);

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: /Optimize your AI spend\. Keep your intelligence\./i,
      }),
    ).toBeInTheDocument();

    const ctaLinks = screen.getAllByRole("link", {
      name: /Analyze my LLM costs/i,
    });
    expect(ctaLinks.length).toBeGreaterThanOrEqual(2);
    for (const link of ctaLinks) {
      expect(link).toHaveAttribute("href", "/analyze");
    }

    expect(
      screen.getByRole("link", { name: /See how it works/i }),
    ).toHaveAttribute("href", "#how-it-works");
  });

  it("explicitly marks the sample report preview as illustrative data", () => {
    render(<HomePage />);

    expect(screen.getByText(/Illustrative Sample Data/i)).toBeInTheDocument();
    expect(
      screen.getByText(/do not represent live provider quotes/i),
    ).toBeInTheDocument();
  });

  it("renders all five optimization capabilities and toggles FAQ items accessibly", async () => {
    const user = userEvent.setup();
    render(<HomePage />);

    for (const lever of [
      "Model downgrade",
      "Prompt caching",
      "Batch pricing",
      "Intelligent routing",
      "Committed capacity",
    ]) {
      expect(
        screen.getByRole("heading", { level: 3, name: lever }),
      ).toBeInTheDocument();
    }

    const secondFaqButton = screen.getByRole("button", {
      name: /Will model downgrade recommendations hurt output quality/i,
    });
    expect(secondFaqButton).toHaveAttribute("aria-expanded", "false");

    await user.click(secondFaqButton);
    expect(secondFaqButton).toHaveAttribute("aria-expanded", "true");
  });

  it("toggles the mobile navigation menu cleanly", async () => {
    const user = userEvent.setup();
    render(<HomePage />);

    const menuButton = screen.getByRole("button", {
      name: /Open navigation menu/i,
    });
    expect(menuButton).toHaveAttribute("aria-expanded", "false");

    await user.click(menuButton);
    expect(menuButton).toHaveAttribute("aria-expanded", "true");
    expect(
      screen.getByRole("navigation", { name: /Mobile navigation/i }),
    ).toBeInTheDocument();
  });

  it("renders the /analyze Phase 1 shell without fake live calculations", () => {
    render(<AnalyzePlaceholderPage />);

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: /Workload intake is scheduled for Phases 2–5/i,
      }),
    ).toBeInTheDocument();
    expect(screen.getByText(/Phase 1 Shell Route/i)).toBeInTheDocument();
  });
});

