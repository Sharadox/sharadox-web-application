import { expect, test } from "@sharadox/test-web-library/end-to-end-test";
import { prepareVisualSnapshot } from "@sharadox/test-web-library/visual-snapshot";

// prepareVisualSnapshot pauses the page's clock before it opens the page and settles it itself: waiting for frames
// and animations after the goto (pageSettle) would wait on a clock that never moves.
test.use({ pageSettle: false });

// The one layout (owner's design, 2026-12-30): the default styles (Black; rounded corners) in both languages, White once
// (as a visitor who picked it), the Portfolio with its local navigation, the license page, the Account page, the design
// system's overview and the 404.
for (const [path, style, name] of [
  ["/en", undefined, "home-en"],
  ["/pt", undefined, "home-pt"],
  ["/en", "white", "home-en-white"],
  ["/en/portfolio", undefined, "portfolio-en"],
  ["/en/account", undefined, "account-en"],
  ["/en/documentation/design", undefined, "design-en"],
  ["/pt/license", undefined, "license-pt"],
  ["/en/off-the-map", undefined, "not-found-en"],
] as const) {
  test(`${name} looks right`, async ({ page }) => {
    if (style) await page.addInitScript((chosen) => localStorage.setItem("style", chosen), style);
    await prepareVisualSnapshot(page, path);
    await expect(page).toHaveScreenshot(`${name}.png`, {
      fullPage: true,
      // The canvas's container, not the canvas: its size comes from CSS alone, while the canvas is resized by script
      // and can change while Playwright stretches the window for the full-page shot.
      mask: [page.locator("div:has(> canvas)")],
      timeout: 40000,
    });
  });
}
