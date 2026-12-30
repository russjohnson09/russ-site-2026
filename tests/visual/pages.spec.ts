import { expect, test } from "@playwright/test";

const PAGES = [
  ["splash", "/"],
  ["resume", "/resume"],
  ["latex-test", "/latex-test"],
  ["login", "/login"],
] as const;

for (const [name, path] of PAGES) {
  test(`${name}`, async ({ page }) => {
    await page.goto(path, { waitUntil: "networkidle" });
    await expect(page).toHaveScreenshot(`${name}.png`, { fullPage: true });
  });

  test(`${name} dark`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: "dark" });
    await page.goto(path, { waitUntil: "networkidle" });
    await expect(page).toHaveScreenshot(`${name}-dark.png`, {
      fullPage: true,
    });
  });
}
