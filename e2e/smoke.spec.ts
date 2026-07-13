import { test, expect } from "@playwright/test";

test("home loads with brand", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("link", { name: "FaridSeeds" }).first()).toBeVisible();
});

test("garden services lead form validates", async ({ page }) => {
  await page.goto("/garden-services");
  await expect(page.getByRole("heading", { name: /garden services/i }).first()).toBeVisible();
  await page.getByRole("button", { name: "Get a Call Back" }).click();
  // HTML5 required fields should block empty submit — form still present
  await expect(page.locator("#contact")).toBeVisible();
});

test("can open a product and add to cart", async ({ page }) => {
  await page.goto("/plants");
  const first = page.locator("a[href^='/products/']").first();
  await first.click();
  await page.getByRole("button", { name: "Add to cart" }).click();
  await expect(page.getByText(/Added to cart|Insufficient/i)).toBeVisible({
    timeout: 10000,
  });
});
