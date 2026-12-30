import type { Page } from "@playwright/test";
import { expect, test } from "@sharadox/test-web-library/end-to-end-test";
import { describeLogoBackToTop } from "@sharadox/test-web-library/logo-suite";

// The one layout (owner's design, 2026-12-30): the header, the local navigation at the page's start, On This Page at
// its end, the footer. Each test sets its own screen, so the desktop and phone projects run the same checks.

const PROJECT = "/en/portfolio/luis-pires-decor-website-and-rebranding";
const PHONE = { width: 390, height: 844 };
const PHONE_SIDEWAYS = { width: 844, height: 390 };
const TABLET = { width: 1000, height: 800 };
const COMPUTER = { width: 1440, height: 900 };

/** Reads the page in right-to-left text, as a right-to-left language would (the direction and the language). */
async function readRightToLeft(page: Page) {
  await page.evaluate(() => {
    document.documentElement.setAttribute("dir", "rtl");
    document.documentElement.setAttribute("lang", "ar");
  });
}

/** The box of an element, measured. */
async function box(page: Page, selector: string) {
  return (await page.locator(selector).first().boundingBox())!;
}

test("the header hides as the page scrolls down and shows again as soon as it scrolls up", async ({ page }) => {
  await page.setViewportSize(COMPUTER);
  await page.goto("/en/privacy");
  await page.waitForLoadState("load");
  const header = page.getByRole("banner");
  for (const y of [200, 400, 600, 800]) await page.evaluate((top) => scrollTo(0, top), y);
  await expect(header).toHaveAttribute("data-hidden", "");
  await expect.poll(async () => (await header.boundingBox())!.y + (await header.boundingBox())!.height).toBeLessThan(2);
  await page.evaluate(() => scrollTo(0, 500));
  await expect(header).not.toHaveAttribute("data-hidden", "");
  await expect.poll(async () => (await header.boundingBox())!.y).toBe(0);
});

test("the header holds the logotype, the global navigation and three 32 pixel square icon buttons", async ({
  page,
}) => {
  await page.setViewportSize(COMPUTER);
  await page.goto("/en/privacy");
  const header = page.getByRole("banner");
  const navigation = header.getByRole("navigation", { name: "Main" });
  await expect(navigation.getByRole("link", { name: "Home" })).toBeVisible();
  // A page inside a dropdown marks the dropdown as chosen.
  await expect(navigation.getByRole("button", { name: "Legal" })).toHaveAttribute("data-state", "active");
  for (const name of ["Settings", /^Communications/, "Sign In"]) {
    const button = header.getByRole(name === "Sign In" ? "link" : "button", { name });
    const size = (await button.boundingBox())!;
    expect([size.width, size.height]).toEqual([32, 32]);
  }
  await expect(header.getByRole("button", { name: /Search/ })).toHaveCount(0);
  await navigation.getByRole("button", { name: "Legal" }).click();
  await page.getByRole("link", { name: "License" }).first().click();
  await expect(page).toHaveURL(/\/en\/license$/);
});

test("Sign In leads to the site's own sign-in page, which says the account is coming", async ({ page }) => {
  await page.goto("/en");
  await page.getByRole("banner").getByRole("link", { name: "Sign In" }).click();
  await expect(page).toHaveURL(/\/en\/sign-in$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Sign In");
});

test("the corners of the header's buttons follow the corner style", async ({ page }) => {
  await page.setViewportSize(COMPUTER);
  await page.goto("/en");
  const settings = page.getByRole("banner").getByRole("button", { name: "Settings", exact: true });
  const radius = () => settings.evaluate((element) => getComputedStyle(element).borderTopLeftRadius);
  const rounded = await radius();
  await settings.click();
  await page.getByRole("radiogroup", { name: "Corners" }).getByRole("radio", { name: "Square" }).click();
  await expect.poll(radius).toBe("0px");
  await page.getByRole("radiogroup", { name: "Corners" }).getByRole("radio", { name: "Circle" }).click();
  await expect.poll(radius).not.toBe(rounded);
});

test("communications: an unread count, each read, unread or deleted, and all at once after asking", async ({
  page,
}) => {
  await page.goto("/en");
  const bell = page.getByRole("banner").getByRole("button", { name: /^Communications/ });
  await expect(bell).toHaveAccessibleName(/2 unread/);
  await bell.click();
  const menu = page.getByRole("dialog", { name: /^Communications/ });
  await menu.getByRole("button", { name: "Mark as Read" }).first().click();
  await expect(bell).toHaveAccessibleName(/1 unread/);
  await menu.getByRole("button", { name: "More" }).click();
  await page.getByRole("menuitem", { name: "Mark All as Read" }).click();
  await expect(bell).not.toHaveAccessibleName(/unread/);
  await menu.getByRole("button", { name: "More" }).click();
  await page.getByRole("menuitem", { name: "Delete All" }).click();
  const confirm = page.getByRole("dialog", { name: "Delete All Communications?" });
  await confirm.getByRole("button", { name: "Delete All" }).click();
  await expect(confirm).toBeHidden();
  if (!(await menu.isVisible())) await bell.click();
  await expect(menu.getByText("Nothing new.")).toBeVisible();
  // Remembered in this browser.
  await page.reload();
  await expect(bell).not.toHaveAccessibleName(/unread/);
});

test("on a phone the global navigation moves into the menu, the end's buttons stay, at 320 pixels too", async ({
  page,
}) => {
  for (const viewport of [{ width: 320, height: 640 }, PHONE]) {
    await page.setViewportSize(viewport);
    await page.goto("/en");
    const header = page.getByRole("banner");
    await expect(header.getByRole("navigation", { name: "Main" })).toBeHidden();
    for (const name of ["Settings", /^Communications/])
      await expect(header.getByRole("button", { name })).toBeVisible();
    await expect(header.getByRole("link", { name: "Sign In" })).toBeVisible();
    // Nothing spills past the screen's edge.
    const right = await header.evaluate((banner) =>
      Math.max(...[...banner.querySelectorAll("*")].map((element) => element.getBoundingClientRect().right)),
    );
    expect(right, `at ${viewport.width}px`).toBeLessThanOrEqual(viewport.width);
    await header.getByRole("button", { name: "Open the Menu" }).click();
    await header.getByRole("link", { name: "Portfolio" }).click();
    await expect(page).toHaveURL(/\/en\/portfolio$/);
    await expect(header.getByRole("button", { name: "Open the Menu" })).toHaveAttribute("aria-expanded", "false");
  }
});

test("a phone held sideways (844 wide) is a tablet: the global navigation in the header, nothing past its edge", async ({
  page,
}) => {
  await page.setViewportSize(PHONE_SIDEWAYS);
  await page.goto(PROJECT);
  const header = page.getByRole("banner");
  await expect(header.getByRole("navigation", { name: "Main" })).toBeVisible();
  await expect(header.getByRole("button", { name: "Open the Menu" })).toBeHidden();
  const right = await page.evaluate(() =>
    Math.max(
      ...[...document.querySelectorAll("header *, aside *")].map((element) => element.getBoundingClientRect().right),
    ),
  );
  expect(right).toBeLessThanOrEqual(PHONE_SIDEWAYS.width);
  await expect(page.locator("aside[data-side='start']")).toHaveAttribute("data-state", "open");
});

test("the local navigation opens a project's submenu, with a way back to the Portfolio", async ({ page }) => {
  await page.setViewportSize(COMPUTER);
  await page.goto("/en/portfolio");
  const local = page.getByRole("navigation", { name: "Portfolio" });
  await expect(local.getByRole("link", { name: "All Projects" })).toHaveAttribute("aria-current", "page");
  await local.getByRole("button", { name: "Luis Pires Decor" }).click();
  await local.getByRole("link", { name: "Overview" }).click();
  await expect(page).toHaveURL(new RegExp(`${PROJECT}$`));
  await expect(local.getByRole("link", { name: "Overview" })).toHaveAttribute("aria-current", "page");
  await local.getByRole("button", { name: "Back to Portfolio" }).click();
  await expect(local.getByRole("link", { name: "All Projects" })).toBeVisible();
});

test("arriving on a page inside a submenu opens the submenu there", async ({ page }) => {
  await page.setViewportSize(COMPUTER);
  await page.goto(PROJECT);
  const local = page.getByRole("navigation", { name: "Portfolio" });
  await expect(local.getByRole("link", { name: "Overview" })).toHaveAttribute("aria-current", "page");
  await expect(local.getByRole("button", { name: "Back to Portfolio" })).toBeVisible();
});

test("the side columns fold, hide, resize by their border, reset on a double click, and are remembered", async ({
  page,
}) => {
  await page.setViewportSize(COMPUTER);
  await page.goto("/en/privacy");
  const local = page.locator("aside").first();
  const width = async () => Math.round((await local.boundingBox())!.width);
  const start = await width();
  const handle = page.getByRole("separator", { name: "Resize" }).first();
  const grip = (await handle.boundingBox())!;
  await page.mouse.move(grip.x + grip.width / 2, grip.y + 200);
  await page.mouse.down();
  await page.mouse.move(grip.x + grip.width / 2 + 80, grip.y + 200, { steps: 5 });
  await page.mouse.up();
  await expect.poll(width).toBe(start + 80);
  await page.reload();
  await expect.poll(width).toBe(start + 80);
  await page.getByRole("separator", { name: "Resize" }).first().dblclick();
  await expect.poll(width).toBe(start);
  await local.getByRole("button", { name: "Fold" }).click();
  await expect(local).toHaveAttribute("data-state", "folded");
  await page.reload();
  await expect(local).toHaveAttribute("data-state", "folded");
  await local.getByRole("button", { name: "Open", exact: true }).click();
  await local.getByRole("button", { name: "Hide" }).click();
  await expect(local).toHaveAttribute("data-state", "hidden");
  await page.getByRole("button", { name: "Open Legal" }).click();
  await expect(local).toHaveAttribute("data-state", "open");
});

test("solid lines under the header, above the footer and between the columns; 16 pixels inside each", async ({
  page,
}) => {
  await page.setViewportSize(COMPUTER);
  await page.goto("/en/privacy");
  const style = (selector: string, property: string) =>
    page
      .locator(selector)
      .first()
      .evaluate((element, name) => getComputedStyle(element).getPropertyValue(name), property);
  expect(await style("header", "border-bottom-style")).toBe("solid");
  expect(await style("footer", "border-top-style")).toBe("solid");
  expect(await style("aside[data-side='start']", "border-inline-end-style")).toBe("solid");
  expect(await style("aside[data-side='end']", "border-inline-start-style")).toBe("solid");
  expect(await style("main", "padding-top")).toBe("16px");
});

test("On This Page marks the heading being read and glides to the one clicked", async ({ page }) => {
  await page.setViewportSize(COMPUTER);
  await page.goto("/en/privacy");
  const outline = page.getByRole("navigation", { name: "On This Page" });
  await expect(outline.getByRole("link").first()).toHaveAttribute("aria-current", "location");
  await outline.getByRole("link", { name: "Your Rights" }).click();
  await expect(page).toHaveURL(/#your-rights$/);
  await expect(page.getByRole("heading", { name: "Your Rights" })).toBeInViewport();
  await expect(outline.getByRole("link", { name: "Your Rights" })).toHaveAttribute("aria-current", "location");
});

test("between a tablet and a computer, the local navigation starts open and On This Page hidden", async ({ page }) => {
  await page.setViewportSize(TABLET);
  await page.goto("/en/privacy");
  await expect(page.locator("aside[data-side='start']")).toHaveAttribute("data-state", "open");
  await expect(page.locator("aside[data-side='end']")).toHaveAttribute("data-state", "hidden");
  await page.getByRole("button", { name: "Open On This Page" }).click();
  await expect(page.locator("aside[data-side='end']")).toHaveAttribute("data-state", "open");
});

test("on a phone the local navigation opens from a floating button the visitor drags elsewhere, remembered", async ({
  page,
}) => {
  await page.setViewportSize(PHONE);
  await page.goto("/en/privacy");
  const button = page.getByRole("button", { name: "Open Legal" });
  const before = (await button.boundingBox())!;
  expect([before.width, before.height]).toEqual([32, 32]);
  expect(before.x).toBe(16);
  await button.click();
  const drawer = page.getByRole("dialog", { name: "Legal" });
  await drawer.getByRole("link", { name: "License" }).click();
  await expect(page).toHaveURL(/\/en\/license$/);
  await expect(drawer).toBeHidden();
  await page.mouse.move(before.x + 16, before.y + 16);
  await page.mouse.down();
  await page.mouse.move(before.x + 216, before.y - 284, { steps: 8 });
  await page.mouse.up();
  await expect(drawer).toBeHidden();
  await page.reload();
  const after = (await page.getByRole("button", { name: "Open Legal" }).boundingBox())!;
  expect(Math.round(after.x)).toBe(216);
  expect(Math.round(after.y)).toBe(Math.round(before.y - 300));
});

test("on a phone On This Page starts closed and opens by dragging in from the screen's end edge", async ({ page }) => {
  await page.setViewportSize(PHONE);
  await page.goto("/en/privacy");
  await page.waitForLoadState("load");
  await expect(page.getByRole("dialog", { name: "On This Page" })).toHaveCount(0);
  await page.mouse.move(PHONE.width - 2, 400);
  await page.mouse.down();
  await page.mouse.move(PHONE.width - 120, 400, { steps: 6 });
  await page.mouse.up();
  const drawer = page.getByRole("dialog", { name: "On This Page" });
  await expect(drawer).toBeVisible();
  await drawer.getByRole("link", { name: "Your Rights" }).click();
  await expect(drawer).toBeHidden();
  await expect(page.getByRole("heading", { name: "Your Rights" })).toBeInViewport();
});

test("in right-to-left text the layout mirrors: the local navigation at the right, On This Page at the left", async ({
  page,
}) => {
  await page.setViewportSize(COMPUTER);
  await page.goto(PROJECT);
  await readRightToLeft(page);
  const start = await box(page, "aside[data-side='start']");
  const end = await box(page, "aside[data-side='end']");
  expect(start.x).toBeGreaterThan(end.x);
  expect(start.x + start.width).toBe(COMPUTER.width);
  const logo = await box(page, "header a");
  expect(logo.x + logo.width).toBeGreaterThan(COMPUTER.width - 40);
  // Dragging the local navigation's border leftwards widens it.
  const width = start.width;
  const grip = (await page.getByRole("separator", { name: "Resize" }).first().boundingBox())!;
  await page.mouse.move(grip.x + grip.width / 2, grip.y + 200);
  await page.mouse.down();
  await page.mouse.move(grip.x + grip.width / 2 - 40, grip.y + 200, { steps: 5 });
  await page.mouse.up();
  await expect.poll(async () => Math.round((await box(page, "aside[data-side='start']")).width)).toBe(width + 40);
});

test("on a phone in right-to-left text, the floating button starts at the bottom right", async ({ page }) => {
  await page.setViewportSize(PHONE);
  await page.goto("/en/privacy");
  await readRightToLeft(page);
  const button = (await page.getByRole("button", { name: "Open Legal" }).boundingBox())!;
  expect(button.x + button.width).toBe(PHONE.width - 16);
});

describeLogoBackToTop({ path: "/en" });
