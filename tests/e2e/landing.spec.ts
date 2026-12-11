import path from "node:path";
import { expect, test } from "@playwright/test";

const screenshotDir = process.env.SCREENSHOT_DIR;

test.describe("Phase 1 landing page & responsive shell", () => {
  test("desktop layout renders all sections, CTAs navigate cleanly, and FAQ works", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");

    const h1Count = await page.locator("h1").count();
    expect(h1Count).toBe(1);

    await expect(
      page.getByRole("heading", {
        level: 1,
        name: /Optimize your AI spend\. Keep your intelligence\./i,
      }),
    ).toBeVisible();

    await expect(page.getByText("Illustrative Sample Data")).toBeVisible();

    const hasHorizontalOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );
    expect(hasHorizontalOverflow).toBe(false);

    if (screenshotDir) {
      await page.screenshot({
        path: path.join(screenshotDir, "phase1-desktop-hero.png"),
      });
      await page.screenshot({
        path: path.join(screenshotDir, "phase1-desktop-full.png"),
        fullPage: true,
      });
    }

    const faqButton = page.getByRole("button", {
      name: /Will model downgrade recommendations hurt output quality/i,
    });
    await faqButton.scrollIntoViewIfNeeded();
    await faqButton.click();
    await expect(faqButton).toHaveAttribute("aria-expanded", "true");

    await page
      .getByRole("link", { name: "Analyze my LLM costs" })
      .first()
      .click();
    await expect(page).toHaveURL(/\/analyze$/);
    await expect(
      page.getByRole("heading", {
        level: 1,
        name: /Configure your LLM workloads/i,
      }),
    ).toBeVisible();
  });

  test("mobile layout renders without horizontal overflow and supports mobile menu", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/");

    await expect(
      page.getByRole("heading", {
        level: 1,
        name: /Optimize your AI spend\. Keep your intelligence\./i,
      }),
    ).toBeVisible();

    const hasHorizontalOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );
    expect(hasHorizontalOverflow).toBe(false);

    if (screenshotDir) {
      await page.screenshot({
        path: path.join(screenshotDir, "phase1-mobile-top.png"),
      });
      await page.screenshot({
        path: path.join(screenshotDir, "phase1-mobile-full.png"),
        fullPage: true,
      });
    }

    const menuToggle = page.getByRole("button", {
      name: /Open navigation menu/i,
    });
    await menuToggle.click();
    await expect(
      page.getByRole("navigation", { name: /Mobile navigation/i }),
    ).toBeVisible();

    await page
      .getByRole("navigation", { name: /Mobile navigation/i })
      .getByRole("link", { name: "Analyze my LLM costs" })
      .click();
    await expect(page).toHaveURL(/\/analyze$/, { timeout: 15000 });

    if (screenshotDir) {
      await page.screenshot({
        path: path.join(screenshotDir, "phase1-mobile-analyze.png"),
      });
    }
  });
});

