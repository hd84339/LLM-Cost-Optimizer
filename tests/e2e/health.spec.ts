import { expect, test } from "@playwright/test";

test.describe("Application health & shell smoke checks", () => {
  test("root page renders TokenWise application shell", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveTitle(/TokenWise/);
    await expect(
      page.getByRole("link", { name: /TokenWise/i }).first(),
    ).toBeVisible();
  });

  test("health endpoint responds with 200 OK", async ({ request }) => {
    const response = await request.get("/api/health");
    expect(response.status()).toBe(200);
    const body = (await response.json()) as {
      status: string;
      service: string;
    };
    expect(body.status).toBe("ok");
    expect(body.service).toBe("tokenwise");
  });
});
