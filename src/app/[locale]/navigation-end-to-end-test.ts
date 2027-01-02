import type { Page } from "@playwright/test";
import { expect, test } from "@sharadox/sharadox-web-application/app/_settled-page";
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
  for (const name of ["Settings", /^Communications/, "Account"]) {
    const button = header.getByRole(name === "Account" ? "link" : "button", {
      name,
      exact: name !== "Account" ? undefined : true,
    });
    const size = (await button.boundingBox())!;
    expect([size.width, size.height]).toEqual([32, 32]);
  }
  await expect(header.getByRole("button", { name: /Search/ })).toHaveCount(0);
  await navigation.getByRole("button", { name: "Legal" }).click();
  await page.getByRole("link", { name: "License" }).first().click();
  await expect(page).toHaveURL(/\/en\/license$/);
});

test("Account leads to the site's own Account page, which says the account is coming", async ({ page }) => {
  await page.goto("/en");
  // The announcement bar comes in once the page runs: wait until it has settled, or it moves what is measured or clicked.
  await page
    .locator("[data-announcement-bar]")
    .evaluate((bar) => Promise.all(bar.getAnimations().map((animation) => animation.finished)));
  await page.getByRole("banner").getByRole("link", { name: "Account" }).click();
  await expect(page).toHaveURL(/\/en\/account$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Account");
});

test("the corners of the header's buttons follow the corner style", async ({ page }) => {
  await page.setViewportSize(COMPUTER);
  await page.goto("/en");
  // The announcement bar comes in once the page runs: wait until it has settled, or it moves what is measured or clicked.
  await page
    .locator("[data-announcement-bar]")
    .evaluate((bar) => Promise.all(bar.getAnimations().map((animation) => animation.finished)));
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
    await expect(header.getByRole("link", { name: "Account" })).toBeVisible();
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
  // The way back: an arrow before the column's small title, the project's name.
  await page.locator("aside[data-side='start']").getByRole("button", { name: "Back to Portfolio" }).click();
  await expect(local.getByRole("link", { name: "All Projects" })).toBeVisible();
});

test("arriving on a page inside a submenu opens the submenu there", async ({ page }) => {
  await page.setViewportSize(COMPUTER);
  await page.goto(PROJECT);
  const local = page.getByRole("navigation", { name: "Portfolio" });
  await expect(local.getByRole("link", { name: "Overview" })).toHaveAttribute("aria-current", "page");
  await expect(
    page.locator("aside[data-side='start']").getByRole("button", { name: "Back to Portfolio" }),
  ).toBeVisible();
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

test("on a phone each side column opens from its button fixed below the header (top start and end), not draggable", async ({
  page,
}) => {
  await page.setViewportSize(PHONE);
  await page.goto("/en/privacy");
  await page.waitForLoadState("load");
  const header = (await page.getByRole("banner").boundingBox())!;
  const local = page.getByRole("button", { name: "Open Legal" });
  const outline = page.getByRole("button", { name: "Open On This Page" });
  const start = (await local.boundingBox())!;
  const end = (await outline.boundingBox())!;
  expect([start.width, start.height, end.width, end.height]).toEqual([32, 32, 32, 32]);
  expect([start.x, Math.round(start.y)]).toEqual([16, Math.round(header.height + 16)]);
  expect([end.x + end.width, Math.round(end.y)]).toEqual([PHONE.width - 16, Math.round(header.height + 16)]);
  await expect(local).toHaveAttribute("title", "Open Legal");
  // A drag moves nothing.
  await page.mouse.move(start.x + 16, start.y + 16);
  await page.mouse.down();
  await page.mouse.move(start.x + 216, start.y + 284, { steps: 8 });
  await page.mouse.up();
  expect((await local.boundingBox())!.x).toBe(16);
  await local.click();
  const drawer = page.getByRole("dialog", { name: "Legal" });
  await drawer.getByRole("link", { name: "License" }).click();
  await expect(page).toHaveURL(/\/en\/license$/);
  await expect(drawer).toBeHidden();
  await page.getByRole("button", { name: "Open On This Page" }).click();
  await expect(page.getByRole("dialog", { name: "On This Page" })).toBeVisible();
});

test("on a phone the side columns' buttons move up with the header as it hides", async ({ page }) => {
  await page.setViewportSize(PHONE);
  await page.goto("/en/privacy");
  await page.waitForLoadState("load");
  const local = page.getByRole("button", { name: "Open Legal" });
  await page.mouse.move(200, 500);
  for (let step = 0; step < 8; step++) {
    await page.mouse.wheel(0, 150);
    await page.waitForTimeout(80);
  }
  await expect(page.getByRole("banner")).toHaveAttribute("data-hidden", "");
  await expect.poll(async () => Math.round((await local.boundingBox())!.y)).toBe(16);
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
  // Its outer edge at the wrapper's (1280, centered).
  expect(start.x + start.width).toBe(COMPUTER.width - (COMPUTER.width - 1280) / 2);
  const logo = await box(page, "header a[class*=wordmark]");
  // The logotype at the wrapper's right, lined up with the local navigation.
  expect(Math.round(logo.x + logo.width)).toBe(Math.round(start.x + start.width - 16));
  // Dragging the local navigation's border leftwards widens it.
  const width = start.width;
  const grip = (await page.getByRole("separator", { name: "Resize" }).first().boundingBox())!;
  await page.mouse.move(grip.x + grip.width / 2, grip.y + 200);
  await page.mouse.down();
  await page.mouse.move(grip.x + grip.width / 2 - 40, grip.y + 200, { steps: 5 });
  await page.mouse.up();
  await expect.poll(async () => Math.round((await box(page, "aside[data-side='start']")).width)).toBe(width + 40);
});

test("on a phone in right-to-left text, the local navigation's button is at the top right, On This Page's at the left", async ({
  page,
}) => {
  await page.setViewportSize(PHONE);
  await page.goto("/en/privacy");
  await readRightToLeft(page);
  const local = (await page.getByRole("button", { name: "Open Legal" }).boundingBox())!;
  expect(local.x + local.width).toBe(PHONE.width - 16);
  const outline = (await page.getByRole("button", { name: "Open On This Page" }).boundingBox())!;
  expect(outline.x).toBe(16);
});

test("on a phone the local navigation opens by dragging in from the screen's start edge too", async ({ page }) => {
  await page.setViewportSize(PHONE);
  await page.goto("/en/privacy");
  await page.waitForLoadState("load");
  await page.mouse.move(2, 500);
  await page.mouse.down();
  await page.mouse.move(120, 500, { steps: 6 });
  await page.mouse.up();
  await expect(page.getByRole("dialog", { name: "Legal" })).toBeVisible();
});

test("the first Tab shows Skip to Main Content at the top start, 16 from the edges, 32 high, filled in the brand color", async ({
  page,
}) => {
  await page.setViewportSize(COMPUTER);
  await page.goto("/en/privacy");
  await page.waitForLoadState("load");
  await page.keyboard.press("Tab");
  const skip = page.getByRole("link", { name: "Skip to Main Content" });
  await expect(skip).toBeFocused();
  const place = (await skip.boundingBox())!;
  expect([place.x, place.y, place.height]).toEqual([16, 16, 32]);
  await expect(skip).toHaveAttribute("data-variant", "filled");
  await expect(skip).toHaveAttribute("data-color", "brand");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#content$/);
});

test("the keyboard's focus ring is in the brand color, on every color style", async ({ page }) => {
  await page.setViewportSize(COMPUTER);
  await page.goto("/en/privacy");
  await page.waitForLoadState("load");
  for (const color of ["white", "black"]) {
    await page.evaluate((style) => document.documentElement.setAttribute("data-style-color", style), color);
    await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Home", exact: true }).focus();
    await page.keyboard.press("Tab");
    const ring = await page.evaluate(() => {
      const probe = document.createElement("span");
      probe.style.color = "var(--brand-color)";
      document.body.append(probe);
      const brand = getComputedStyle(probe).color;
      probe.remove();
      const focused = getComputedStyle(document.activeElement!);
      return { outline: focused.outlineColor, style: focused.outlineStyle, brand };
    });
    expect(ring.style, color).toBe("solid");
    expect(ring.outline, color).toBe(ring.brand);
  }
});

test("the header's sections sit 16 apart, its dropdowns centered under their buttons, their box on its line", async ({
  page,
}) => {
  await page.setViewportSize(COMPUTER);
  await page.goto("/en/privacy");
  const header = page.getByRole("banner");
  const logo = (await header.getByRole("link", { name: "Sharadox Home" }).boundingBox())!;
  const home = (await header.getByRole("navigation", { name: "Main" }).boundingBox())!;
  expect(Math.round(home.x - (logo.x + logo.width))).toBe(16);
  const bottom = (await header.boundingBox())!;
  const legal = header.getByRole("button", { name: "Legal" });
  const trigger = (await legal.boundingBox())!;
  await legal.click();
  const panel = (await page.locator("[popover]:popover-open > [role=dialog]").first().boundingBox())!;
  expect(Math.abs(panel.x + panel.width / 2 - (trigger.x + trigger.width / 2))).toBeLessThanOrEqual(1);
  expect(Math.abs(panel.y - (trigger.y + trigger.height + 16))).toBeLessThanOrEqual(1);
  expect(panel.y).toBeGreaterThanOrEqual(bottom.y + bottom.height - 2);
  // Its pages' words line up at their start.
  await expect(page.getByRole("link", { name: "License" }).first()).toHaveAttribute("data-justify", "start");
  // At the screen's end, Settings' panel stays 16 from the edge (a screen as wide as the wrapper).
  await page.keyboard.press("Escape");
  await page.setViewportSize({ width: 1280, height: 900 });
  await header.getByRole("button", { name: "Settings", exact: true }).click();
  const settings = (await page.getByRole("dialog", { name: "Settings" }).boundingBox())!;
  expect(Math.round(settings.x + settings.width)).toBe(1280 - 16);
});

test("the header's icon buttons and cut words show their names in the browser's own tip", async ({ page }) => {
  await page.setViewportSize(COMPUTER);
  await page.goto("/en/privacy");
  const header = page.getByRole("banner");
  await expect(header.getByRole("button", { name: "Settings", exact: true })).toHaveAttribute("title", "Settings");
  await expect(header.getByRole("link", { name: "Account" })).toHaveAttribute("title", "Account");
  const outline = page.getByRole("navigation", { name: "On This Page" });
  const cut = outline.getByText(/^Transfers Outside/);
  await expect(cut).toHaveAttribute("title", /^Transfers Outside the European/);
  // Words that fit have none.
  await expect(outline.getByText("Your Rights")).not.toHaveAttribute("title", /.*/);
});

test("Settings: color and corners as icon choices, and Hide Header on Scroll, turned on, turning the hiding off", async ({
  page,
}) => {
  await page.setViewportSize(COMPUTER);
  await page.goto("/en/privacy");
  await page.waitForLoadState("load");
  const header = page.getByRole("banner");
  await header.getByRole("button", { name: "Settings", exact: true }).click();
  const colors = page.getByRole("radiogroup", { name: "Color" });
  expect((await colors.boundingBox())!.height).toBe(32);
  await expect(colors.getByRole("radio", { name: "Black" })).toHaveAttribute("title", "Black");
  const toggle = page.getByRole("switch", { name: "Hide Header on Scroll" });
  await expect(toggle).toHaveAttribute("aria-checked", "true");
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-checked", "false");
  await page.keyboard.press("Escape");
  for (const y of [200, 400, 600, 800]) await page.evaluate((top) => scrollTo(0, top), y);
  await page.waitForTimeout(400);
  await expect(header).not.toHaveAttribute("data-hidden", "");
  await page.reload();
  for (const y of [200, 400, 600, 800]) await page.evaluate((top) => scrollTo(0, top), y);
  await page.waitForTimeout(400);
  await expect(header).not.toHaveAttribute("data-hidden", "");
});

test("a side column's border snaps it folded or hidden; hidden, a drag from the page's edge folds it, then opens it", async ({
  page,
}) => {
  await page.setViewportSize(COMPUTER);
  await page.goto("/en/privacy");
  const local = page.locator("aside[data-side='start']");
  // The column's outer edge: the wrapper's.
  const edge = (await local.boundingBox())!.x;
  const grip = (await page.getByRole("separator", { name: "Resize" }).first().boundingBox())!;
  const x = grip.x + grip.width / 2;
  await page.mouse.move(x, 400);
  await page.mouse.down();
  await page.mouse.move(edge + 70, 400, { steps: 6 });
  await expect(local).toHaveAttribute("data-state", "folded");
  await page.mouse.move(edge + 6, 400, { steps: 4 });
  await expect(local).toHaveAttribute("data-state", "hidden");
  await page.mouse.up();
  await expect(local).toHaveAttribute("data-state", "hidden");
  // The button bringing it back, below the header at the top start.
  const reopen = (await page.getByRole("button", { name: "Open Legal" }).boundingBox())!;
  const header = (await page.getByRole("banner").boundingBox())!;
  expect([reopen.x, Math.round(reopen.y)]).toEqual([edge + 16, Math.round(header.height + 16)]);
  await page.mouse.move(edge + 6, 500);
  await page.mouse.down();
  await page.mouse.move(edge + 70, 500, { steps: 6 });
  await expect(local).toHaveAttribute("data-state", "folded");
  await page.mouse.move(edge + 300, 500, { steps: 6 });
  await page.mouse.up();
  await expect(local).toHaveAttribute("data-state", "open");
  await expect.poll(async () => Math.round((await local.boundingBox())!.width)).toBeGreaterThan(280);
});

describeLogoBackToTop({ path: "/en" });

test("on a very wide screen the page is wrapped at 1280: the header's contents, the columns and the footer's line up; lines run edge to edge", async ({
  page,
}) => {
  const WIDE = { width: 2560, height: 1000 };
  await page.setViewportSize(WIDE);
  await page.goto("/en/privacy");
  const side = (WIDE.width - 1280) / 2;
  const header = page.getByRole("banner");
  // Lines edge to edge.
  expect((await header.boundingBox())!.width).toBe(WIDE.width);
  expect((await page.getByRole("contentinfo").boundingBox())!.width).toBe(WIDE.width);
  // The logotype and the local navigation's title start 16 inside the wrapper; the header's last button and On This
  // Page's column end 16 inside it.
  const logo = (await header.getByRole("link", { name: "Sharadox Home" }).boundingBox())!;
  expect(logo.x).toBe(side + 16);
  const local = (await page.locator("aside[data-side='start']").boundingBox())!;
  expect(local.x).toBe(side);
  const title = (await page.locator("aside[data-side='start']").getByText("Legal", { exact: true }).boundingBox())!;
  expect(title.x).toBe(side + 16);
  const account = (await header.getByRole("link", { name: "Account" }).boundingBox())!;
  expect(account.x + account.width).toBe(WIDE.width - side - 16);
  const outline = (await page.locator("aside[data-side='end']").boundingBox())!;
  expect(outline.x + outline.width).toBe(WIDE.width - side);
  // The footer's contents are wrapped too.
  const footerLogo = (await page.getByRole("contentinfo").getByRole("link", { name: "Sharadox Home" }).boundingBox())!;
  expect(footerLogo.x).toBe(side + 16);
});

test("on a screen no wider than the wrapper, the logotype and the local navigation line up 16 from the screen's edge", async ({
  page,
}) => {
  await page.setViewportSize(TABLET);
  await page.goto("/en/privacy");
  const logo = (await page.getByRole("banner").getByRole("link", { name: "Sharadox Home" }).boundingBox())!;
  const title = (await page.locator("aside[data-side='start']").getByText("Legal", { exact: true }).boundingBox())!;
  expect([logo.x, title.x]).toEqual([16, 16]);
});

test("the logotype follows the corner style: it switches at once, and a saved choice shows from the first paint", async ({
  page,
}) => {
  await page.setViewportSize(COMPUTER);
  await page.goto("/en");
  const logo = page.getByRole("banner").getByRole("link", { name: "Sharadox Home" });
  const shown = () =>
    logo.evaluate((link) =>
      [...link.querySelectorAll("svg[data-corner]")]
        .filter((drawing) => getComputedStyle(drawing).display !== "none")
        .map((drawing) => drawing.getAttribute("data-corner")),
    );
  expect(await shown()).toEqual(["rounded"]);
  await page.getByRole("banner").getByRole("button", { name: "Settings", exact: true }).click();
  for (const corner of ["Circle", "Square", "Rounded"]) {
    await page.getByRole("radiogroup", { name: "Corners" }).getByRole("radio", { name: corner }).click();
    await expect.poll(shown).toEqual([corner.toLowerCase()]);
  }
  // Saved, it is the one drawn from the first paint: checked as soon as the header is in the page, before any script.
  await page.evaluate(() => localStorage.setItem("style-corner", "square"));
  await page.goto("/en", { waitUntil: "commit" });
  await page.waitForSelector("header svg[data-corner]", { state: "attached" });
  expect(await shown()).toEqual(["square"]);
  await page.waitForLoadState("load");
  expect(await shown()).toEqual(["square"]);
});
