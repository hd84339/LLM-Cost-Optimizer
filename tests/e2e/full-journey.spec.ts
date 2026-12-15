import path from "node:path";
import { expect, test } from "@playwright/test";

const screenshotDir = process.env.SCREENSHOT_DIR;

test.describe("TokenWise end-to-end journey: analyze -> results -> lead capture -> public report", () => {
  test("desktop journey verifies results dashboard, charts, lead capture, public report privacy, and invalid slug 404", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/analyze");

    await expect(
      page.getByRole("heading", { level: 1, name: /Configure your LLM workloads/i }),
    ).toBeVisible();

    // Update default workload volume via form inputs so savings > $1,000
    await page.getByLabel(/Monthly requests/i).fill("1200000");
    await page.getByLabel(/Average input tokens/i).fill("2400");
    await page.getByLabel(/Average output tokens/i).fill("600");
    await page.getByRole("button", { name: /Save workload/i }).click();

    await page
      .getByRole("link", { name: /Calculate optimization report/i })
      .first()
      .click();
    await expect(page).toHaveURL(/\/results$/);

    await expect(
      page.getByRole("heading", { level: 1, name: /Your LLM optimization results/i }),
    ).toBeVisible();

    await expect(page.getByText(/Current monthly spend/i)).toBeVisible();
    await expect(page.getByText(/Optimized monthly spend/i)).toBeVisible();
    await expect(page.getByText(/Optimization Lever Breakdown/i)).toBeVisible();

    if (screenshotDir) {
      await page.screenshot({
        path: path.join(screenshotDir, "phase6-desktop-results.png"),
        fullPage: true,
      });
    }

    const privateEmail = "playwright-lead@private-company.test";
    const privateCompany = "PrivateCo Holdings";

    await page.getByLabel(/Work email/i).fill(privateEmail);
    await page.getByLabel(/Company/i).fill(privateCompany);
    await page
      .getByRole("button", { name: /Generate shareable report/i })
      .click();

    await expect(
      page.getByText(/Optimization report generated/i),
    ).toBeVisible();

    await page.getByRole("link", { name: /Open public report/i }).click();
    await expect(page).toHaveURL(/\/report\/[A-Za-z0-9_-]+$/);

    await expect(
      page.getByText(/Public Optimization Report/i),
    ).toBeVisible();
    await expect(
      page.getByText(/Configured Workloads & Token Volumes/i),
    ).toBeVisible();

    // Verify PII never leaks onto public report page
    const pageText = await page.locator("body").innerText();
    expect(pageText).not.toContain(privateEmail);
    expect(pageText).not.toContain(privateCompany);

    if (screenshotDir) {
      await page.screenshot({
        path: path.join(screenshotDir, "phase8-desktop-public-report.png"),
        fullPage: true,
      });
    }

    // Verify mobile layout on public report page & results page
    await page.setViewportSize({ width: 375, height: 812 });
    const reportOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );
    expect(reportOverflow).toBe(false);

    if (screenshotDir) {
      await page.screenshot({
        path: path.join(screenshotDir, "phase8-mobile-public-report.png"),
        fullPage: true,
      });
    }

    await page.goto("/results");
    await expect(
      page.getByRole("heading", { level: 1, name: /Your LLM optimization results/i }),
    ).toBeVisible();
    const resultsOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );
    expect(resultsOverflow).toBe(false);

    if (screenshotDir) {
      await page.screenshot({
        path: path.join(screenshotDir, "phase6-mobile-results.png"),
        fullPage: true,
      });
    }

    // Verify invalid report slug shows dedicated not-found UI
    const notFoundResp = await page.goto("/report/invalid_missing_slug_999999");
    expect(notFoundResp?.status()).toBe(404);
    await expect(
      page.getByRole("heading", { level: 1, name: /Optimization report unavailable/i }),
    ).toBeVisible();
  });
});
