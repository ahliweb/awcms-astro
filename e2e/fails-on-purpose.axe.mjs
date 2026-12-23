// Temporary: proves that CI keeps the recording of a failed browser test.
// The next commit removes this file.
import { expect, test } from "@playwright/test";

test("fails on purpose", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("h1").first()).toHaveText("no page has this heading", { timeout: 2_000 });
});
