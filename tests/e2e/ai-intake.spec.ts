import path from "node:path";
import { expect, test } from "@playwright/test";

const screenshotDir = process.env.SCREENSHOT_DIR;

test.describe("Phase 3 plain-English AI intake", () => {
  test("extracts, reviews, edits missing field, confirms into Phase 2 persistence, and verifies desktop/mobile layouts", async ({
    page,
  }) => {
    await page.route("**/api/ai/extract-workload", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          workloads: [
            {
              tempId: "ai_draft_1",
              label: { value: "Customer support chat", status: "inferred" },
              provider: { value: "openai", status: "inferred" },
              modelId: { value: "gpt-6-luna", status: "explicit" },
              monthlyRequests: { value: 100000, status: "explicit" },
              avgInputTokens: { value: 2000, status: "explicit" },
              avgOutputTokens: { value: 500, status: "explicit" },
              taskType: { value: "chat", status: "inferred" },
              qualityRequirement: { value: "good_enough", status: "inferred" },
              repeatedPrefixSharePct: { value: 40, status: "explicit" },
              batchEligibleSharePct: { value: null, status: "missing" },
              warnings: [
                "Batch-eligible share was not stated; enter 0 if all requests are real-time.",
              ],
            },
          ],
          globalWarnings: [],
          providerUsed: "openai",
          modelUsed: "gpt-4.1-nano",
        }),
      });
    });

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/analyze");

    await page.getByRole("button", { name: /Use example description/i }).click();
    await page.getByRole("button", { name: /Analyze workload/i }).click();

    await expect(
      page.getByText(/Review extracted workloads \(1\)/i),
    ).toBeVisible();

    if (screenshotDir) {
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({
        path: path.join(screenshotDir, "phase3-desktop-ai-intake.png"),
        fullPage: true,
      });
    }

    // Fill missing batch-eligible share and confirm
    await page.locator("#ai-batch-ai_draft_1").fill("15");
    await page
      .getByRole("button", { name: /Confirm & add to workloads/i })
      .click();

    await expect(
      page.getByText(/Added "Customer support chat" to your workload workspace/i),
    ).toBeVisible();
    await expect(page.getByText("2 workload lines")).toBeVisible();

    // Reload and verify confirmed AI workload persisted via Phase 2 storage
    await page.reload();
    await expect(page.getByText("2 workload lines")).toBeVisible();
    await expect(
      page.getByRole("button", { name: /^Customer support chat/i }),
    ).toBeVisible();

    // Verify mobile layout with AI extraction review open
    await page.setViewportSize({ width: 375, height: 812 });
    await page.getByRole("button", { name: /Use example description/i }).click();
    await page.getByRole("button", { name: /Analyze workload/i }).click();
    await expect(
      page.getByText(/Review extracted workloads \(1\)/i),
    ).toBeVisible();

    const hasMobileOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );
    expect(hasMobileOverflow).toBe(false);

    if (screenshotDir) {
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({
        path: path.join(screenshotDir, "phase3-mobile-ai-intake.png"),
        fullPage: true,
      });
    }
  });

  test("falls back cleanly to manual Phase 2 configuration when AI endpoint fails", async ({
    page,
  }) => {
    await page.route("**/api/ai/extract-workload", async (route) => {
      await route.fulfill({
        status: 503,
        contentType: "application/json",
        body: JSON.stringify({
          error:
            "AI workload extraction is not configured on this server yet. You can add and edit workloads manually below.",
          code: "MISSING_API_KEY",
          fallbackToManual: true,
        }),
      });
    });

    await page.goto("/analyze");
    await page.getByRole("button", { name: /Use example description/i }).click();
    await page.getByRole("button", { name: /Analyze workload/i }).click();

    await expect(
      page.getByText(/AI workload extraction is not configured/i),
    ).toBeVisible();

    // Manual add still works
    await page.getByRole("button", { name: "Add workload" }).click();
    await expect(page.getByText("2 workload lines")).toBeVisible();
  });
});
