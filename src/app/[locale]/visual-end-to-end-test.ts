import { expect, test } from "@sharadox/test-web-library/end-to-end-test";
import { prepareVisualSnapshot } from "@sharadox/test-web-library/visual-snapshot";

// The default style (Black) in both languages, White once (as a visitor who picked it), and the license page.
for (const [path, style, name] of [
  ["/en", undefined, "home-en"],
  ["/pt", undefined, "home-pt"],
  ["/en", "white", "home-en-white"],
  ["/pt/license", undefined, "license-pt"],
  ["/en/off-the-map", undefined, "not-found-en"],
] as const) {
  test(`${name} looks right`, async ({ page }) => {
    if (style) await page.addInitScript((chosen) => localStorage.setItem("style", chosen), style);
    await prepareVisualSnapshot(page, path);
    // The bar's account comes from the account site in the browser: once it answers (nobody signed in here), the
    // Sign In button is there, in every shot alike.
    await expect(page.getByRole("banner").getByRole("link", { name: /Sign In|Iniciar Sessão/ })).toBeAttached();
    await expect(page).toHaveScreenshot(`${name}.png`, {
      fullPage: true,
      // The canvas's container, not the canvas: its size comes from CSS alone, while the canvas is resized by script
      // and can change while Playwright stretches the window for the full-page shot.
      mask: [page.locator("div:has(> canvas)")],
      timeout: 40000,
    });
  });
}
