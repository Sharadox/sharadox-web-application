import type { Page } from "@playwright/test";
import { expect, test as base } from "@sharadox/test-web-library/end-to-end-test";

/**
 * Waits until a page is ready to be read and used as a visitor would: its fonts loaded (they change every size), the
 * header and the page's content hydrated by React (a click before that does nothing: the button has no handler yet),
 * and the announcement bar's entrance finished (it is drawn only once the page runs) (it pushes the header down as it comes in, moving what is measured or
 * clicked). The `_` keeps this folder out of the site's routes.
 *
 * @example
 * await page.goto("/en");
 * await settlePage(page);
 */
export async function settlePage(page: Page): Promise<void> {
  // A file (robots.txt, an image) has nothing to settle.
  if (!(await page.evaluate(() => document.contentType === "text/html"))) return;
  await page.waitForFunction(() => {
    const hydrated = (element: Element) => Object.keys(element).some((key) => key.startsWith("__reactProps$"));
    return document.fonts.status === "loaded" && [...document.querySelectorAll("header, main")].every(hydrated);
  });
  await page.evaluate(async () => {
    // The bar is drawn only once the page runs, in the render right after hydration: two frames later it is there.
    await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
    const bar = document.querySelector("[data-announcement-bar]");
    if (bar) await Promise.all(bar.getAnimations({ subtree: true }).map((animation) => animation.finished));
  });
}

/**
 * Makes a page settle after every navigation it is told to make (`goto`, `reload`), so no test reads or clicks a page
 * still starting. Pages a test opens itself (`browser.newContext()`) pass through it too.
 *
 * @example
 * const page = settledNavigation(await context.newPage());
 */
export function settledNavigation(page: Page): Page {
  const goto = page.goto.bind(page);
  const reload = page.reload.bind(page);
  page.goto = async (...parameters) => {
    const response = await goto(...parameters);
    await settlePage(page);
    return response;
  };
  page.reload = async (...parameters) => {
    const response = await reload(...parameters);
    await settlePage(page);
    return response;
  };
  return page;
}

/**
 * The site's Playwright `test`: test-web-library's, whose page settles after every navigation (`settledNavigation`).
 *
 * @example
 * import { expect, test } from "@sharadox/sharadox-web-application/app/_settled-page";
 */
export const test = base.extend({
  page: async ({ page }, provide) => {
    await provide(settledNavigation(page));
  },
});

export { expect };
