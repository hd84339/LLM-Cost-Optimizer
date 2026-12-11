import path from "node:path";
import { expect, test } from "@playwright/test";

const screenshotDir = process.env.SCREENSHOT_DIR;

test.describe("Phase 2 workload input and persistence", () => {
  test("creates, edits, switches, persists across reload, and removes workloads on desktop and mobile", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/analyze");

    await expect(
      page.getByRole("heading", {
        level: 1,
        name: /Configure your LLM workloads/i,
      }),
    ).toBeVisible();

    // Update first workload
    const nameInput = page.getByLabel(/Workload name/i);
    await nameInput.fill("Support Chat API");
    await page.getByLabel(/^Provider$/i).selectOption("anthropic");
    await page.getByLabel(/^Model$/i).selectOption("claude-sonnet-5-5");
    await page.getByLabel(/Monthly requests/i).fill("150000");
    await page.getByLabel(/Repeated prefix share/i).fill("45");
    await page.getByRole("button", { name: /Save workload/i }).click();
    await expect(
      page.getByText("Saved locally", { exact: true }),
    ).toBeVisible();

    // Add second workload
    await page.getByRole("button", { name: "Add workload" }).click();
    await page.getByLabel(/Workload name/i).fill("Nightly Batch Evals");
    await page.getByLabel(/^Provider$/i).selectOption("groq");
    await page.getByLabel(/^Model$/i).selectOption("llama-3.1-8b-instant");
    await page.getByLabel(/Batch-eligible share/i).fill("90");
    await page.getByRole("button", { name: /Save workload/i }).click();
    await expect(page.getByText("2 workload lines")).toBeVisible();

    // Switch back to first workload and verify values remain intact
    await page.getByRole("button", { name: /^Support Chat API/i }).click();
    await expect(page.getByLabel(/^Provider$/i)).toHaveValue("anthropic");
    await expect(page.getByLabel(/^Model$/i)).toHaveValue("claude-sonnet-5-5");

    if (screenshotDir) {
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({
        path: path.join(screenshotDir, "phase2-desktop-analyze.png"),
        fullPage: true,
      });
    }

    // Reload page and confirm persistence
    await page.reload();
    await expect(page.getByText("2 workload lines")).toBeVisible();
    await expect(page.getByLabel(/Workload name/i)).toHaveValue(
      "Support Chat API",
    );
    await expect(page.getByLabel(/^Provider$/i)).toHaveValue("anthropic");

    // Verify mobile layout has no horizontal overflow
    await page.setViewportSize({ width: 375, height: 812 });
    const hasMobileOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );
    expect(hasMobileOverflow).toBe(false);

    if (screenshotDir) {
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({
        path: path.join(screenshotDir, "phase2-mobile-analyze.png"),
        fullPage: true,
      });
    }

    // Remove the second workload and confirm only the selected line is deleted
    await page
      .getByRole("button", { name: /Remove Nightly Batch Evals/i })
      .click();
    await expect(page.getByText("1 workload line")).toBeVisible();
    await expect(page.getByLabel(/Workload name/i)).toHaveValue(
      "Support Chat API",
    );
  });

  test("recovers gracefully when localStorage contains malformed JSON", async ({
    page,
  }) => {
    await page.addInitScript(() => {
      window.localStorage.setItem("tokenwise.workloads.v1", "{bad-json");
    });

    await page.goto("/analyze");
    await expect(
      page.getByText(/safely recovered to valid defaults/i),
    ).toBeVisible();
    await expect(page.getByLabel(/Workload name/i)).toHaveValue(
      "Primary chat workload",
    );
  });
});
