import { expect, test } from "@playwright/test";

test("all mode links fit on small phones and wide screens", async ({ page }) => {
  await page.goto("/");
  const links = page.getByRole("navigation", { name: "Game modes" }).getByRole("link");
  await expect(links).toHaveCount(4);
  await page.evaluate(async () => { await document.fonts.ready; });
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 844 });
    await expect(page.getByRole("switch")).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    for (const link of await links.all()) {
      await link.focus();
      await expect(link).toBeFocused();
      expect(await link.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
    }
  }
});

test("reduced motion keeps feedback and a resumed Daily accurate", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const daily = page.getByRole("link", { name: /Daily/ });
  await daily.focus();
  await expect(daily).toHaveCSS("animation-name", "none");
  await page.keyboard.press("Enter");
  const slider = page.getByRole("slider").first();
  await slider.focus();
  await page.keyboard.press("ArrowUp");
  const value = await slider.getAttribute("aria-valuetext");
  await expect(page.getByTestId("guess-value")).toHaveText(value!);
  await page.getByRole("button", { name: "Lock in" }).click();
  await expect(page.getByTestId("your-estimate")).toHaveText(value!);
  await expect(page.locator(".score-verdict")).toHaveCSS("animation-name", "none");
  await page.getByRole("link", { name: "Reachdle" }).click();
  await expect(daily).toContainText("Resume round 2 of 5");
  await daily.click();
  await expect(page.getByText("Round 2 of 5")).toBeVisible();
});
