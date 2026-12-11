import { expect, test } from "@playwright/test";

test.describe("Phase 0 foundation smoke checks", () => {
  test("root page renders TokenWise foundation shell", async ({ page }) => {
    await page.goto("/");
    await expect(
      page.getByRole("heading", { name: "TokenWise" }),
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
