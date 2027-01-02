import type { Locator, Page } from "@playwright/test";
import { expect, test } from "@sharadox/sharadox-web-application/app/_settled-page";

const PHONE = { width: 390, height: 844 };
const SMALLEST = { width: 320, height: 640 };
const PHONE_SIDEWAYS = { width: 640, height: 320 };
const COMPUTER = { width: 1440, height: 900 };
const WIDE = { width: 2560, height: 1200 };

/** Scrolls the page to a place and waits two frames, for the header to hear it. */
async function scrollAt(page: Page, top: number) {
  await page.evaluate(async (y) => {
    scrollTo({ top: y, behavior: "instant" });
    await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
  }, top);
}

/** Whether the header is hidden. */
const hidden = async (page: Page) => (await page.getByRole("banner").getAttribute("data-hidden")) !== null;

/** Reads the page in right-to-left text, as a right-to-left language would. */
async function readRightToLeft(page: Page) {
  await page.evaluate(() => {
    document.documentElement.setAttribute("dir", "rtl");
    document.documentElement.setAttribute("lang", "ar");
  });
}

/** An element's box once it has stopped moving: the same on two readings in a row. */
async function settledBox(locator: Locator) {
  let last = "";
  await expect
    .poll(
      async () => {
        const now = JSON.stringify(await locator.boundingBox());
        const still = now === last && now !== "null";
        last = now;
        return still;
      },
      { intervals: [50] },
    )
    .toBe(true);
  return (await locator.boundingBox())!;
}

/** The pointer of the open dropdown, once it has found its place, and its button's and panel's boxes. */
async function pointerOf(page: Page, button: Locator) {
  const frame = page.locator("[data-floating-frame]:not([data-leaving])");
  await expect(frame).toHaveAttribute("data-top-layer-side", "top");
  const pointer = frame.locator(":scope > [data-floating-pointer]");
  // The dropdown opened before may still be leaving: only this one.
  const open = page.locator("[popover]:popover-open > [role=dialog]");
  await expect(open).toHaveCount(1);
  const own = await settledBox(pointer);
  const trigger = (await button.boundingBox())!;
  const panel = (await open.boundingBox())!;
  return { own, trigger, panel };
}

test("the header waits for 16 pixels of travel one way: a scrollbar drag slipping back and forth never makes it flicker", async ({
  page,
}) => {
  await page.setViewportSize(COMPUTER);
  await page.goto("/en/privacy");
  await page.waitForLoadState("load");
  for (const y of [200, 400, 600, 800]) await scrollAt(page, y);
  expect(await hidden(page)).toBe(true);
  // Dragging down, the bar slips back a few pixels now and then: hidden all along.
  for (const y of [795, 830, 821, 870, 862, 900]) {
    await scrollAt(page, y);
    expect(await hidden(page), `at ${y}`).toBe(true);
  }
  // 15 up from the lowest place is not enough; 16 is.
  await scrollAt(page, 885);
  expect(await hidden(page)).toBe(true);
  await scrollAt(page, 884);
  expect(await hidden(page)).toBe(false);
  // Dragging up, slipping down a little keeps it shown, until 16 down from the highest place.
  for (const y of [890, 860, 870, 840, 855]) {
    await scrollAt(page, y);
    expect(await hidden(page), `at ${y}`).toBe(false);
  }
  await scrollAt(page, 856);
  expect(await hidden(page)).toBe(true);
});

test("dropdowns have a pointer aiming at their button, in their line's color, also when moved to stay on the screen", async ({
  page,
}) => {
  for (const viewport of [COMPUTER, { width: 1280, height: 800 }, WIDE, SMALLEST]) {
    await page.setViewportSize(viewport);
    await page.goto("/en/privacy");
    await page.waitForLoadState("load");
    const names = viewport.width < 768 ? ["Settings"] : ["Settings", "Legal"];
    for (const name of names) {
      const button = page.getByRole("banner").getByRole("button", { name, exact: true });
      await button.click();
      const { own, trigger, panel } = await pointerOf(page, button);
      const at = `${name} at ${viewport.width}`;
      expect([own.width, own.height], at).toEqual([16, 8]);
      // Centered on its button, though Settings' box is moved to stay 16 from the screen's edge.
      expect(Math.abs(own.x + own.width / 2 - (trigger.x + trigger.width / 2)), at).toBeLessThanOrEqual(1);
      // Its base on the box's top edge, in the 16 between the button and the box.
      expect(Math.abs(own.y + own.height - panel.y), at).toBeLessThanOrEqual(1);
      expect(own.y, at).toBeGreaterThanOrEqual(trigger.y + trigger.height);
      const colors = await page.evaluate(() => {
        const shape = document.querySelector(
          "[data-floating-frame]:not([data-leaving]) > [data-floating-pointer] > span",
        )!;
        const box = document.querySelector("[popover]:popover-open > [role=dialog]")!;
        return [getComputedStyle(shape).backgroundColor, getComputedStyle(box).outlineColor];
      });
      expect(colors[0], at).toBe(colors[1]);
      await page.keyboard.press("Escape");
      await expect(page.locator("[data-floating-pointer]")).toHaveCount(0);
    }
  }
});

test("in right-to-left text the pointer still aims at its button", async ({ page }) => {
  await page.setViewportSize(COMPUTER);
  await page.goto("/en/privacy");
  await page.waitForLoadState("load");
  await readRightToLeft(page);
  for (const name of ["Settings", "Legal"]) {
    const button = page.getByRole("banner").getByRole("button", { name, exact: true });
    await button.click();
    const { own, trigger } = await pointerOf(page, button);
    expect(Math.abs(own.x + own.width / 2 - (trigger.x + trigger.width / 2)), name).toBeLessThanOrEqual(1);
    await page.keyboard.press("Escape");
  }
});

test("the pointer's tip follows the corner style: sharp square, a little rounded, round for circle", async ({
  page,
}) => {
  await page.setViewportSize(COMPUTER);
  await page.goto("/en/privacy");
  await page.waitForLoadState("load");
  for (const [corner, tip] of [
    ["Square", "0px"],
    ["Rounded", "2px"],
    ["Circle", "4px"],
  ] as const) {
    const settings = page.getByRole("banner").getByRole("button", { name: "Settings", exact: true });
    await settings.click();
    await page.getByRole("radiogroup", { name: "Corners" }).getByRole("radio", { name: corner }).click();
    // The pointer follows on its next frame.
    await expect
      .poll(
        () =>
          page.evaluate(
            () =>
              getComputedStyle(
                document.querySelector("[data-floating-frame]:not([data-leaving]) > [data-floating-pointer] > span")!,
              ).borderTopLeftRadius,
          ),
        { message: corner },
      )
      .toBe(tip);
    await page.keyboard.press("Escape");
    await expect(settings).toHaveAttribute("aria-expanded", "false");
  }
});

test("everything floating is on the glassy surface: the dropdowns, the phone menu, its full-screen panels and a dialog's backdrop, its box outlined", async ({
  page,
}) => {
  // Its background and its blur (or its backdrop's).
  const surface = (element: Element, pseudo: string | null) => {
    const style = getComputedStyle(element, pseudo);
    return [style.backgroundColor.replace(/\s/g, ""), style.backdropFilter];
  };
  await page.setViewportSize(COMPUTER);
  await page.goto("/en");
  const glass = [expect.stringMatching(/0\.85\)$/), "blur(16px)"];
  await page.getByRole("banner").getByRole("button", { name: "Legal", exact: true }).click();
  expect(await page.locator("[popover]:popover-open > [role=dialog]").evaluate(surface, null)).toEqual(glass);
  await page.keyboard.press("Escape");
  // A dialog: Delete All's question.
  const bell = page.getByRole("banner").getByRole("button", { name: /^Communications/ });
  await bell.click();
  await page
    .getByRole("dialog", { name: /^Communications/ })
    .getByRole("button", { name: "More" })
    .click();
  await page.getByRole("menuitem", { name: "Delete All" }).click();
  const confirm = page.getByRole("dialog", { name: "Delete All Communications?" });
  await expect(confirm).toBeVisible();
  const dialog = page.locator("dialog[open]");
  expect(await dialog.evaluate(surface, "::backdrop")).toEqual(glass);
  expect(await dialog.evaluate((element) => element.firstElementChild!.getAttribute("data-variant"))).toBe("outlined");
  await page.keyboard.press("Escape");
  // The phone's menu and a side column, over the whole screen: on the header's own surface, spread over it.
  await page.setViewportSize(PHONE);
  await page.goto("/en/privacy");
  await page.waitForLoadState("load");
  const header = page.getByRole("banner");
  await page.getByRole("button", { name: "Open the Menu" }).click();
  expect(await header.evaluate(surface, "::before")).toEqual(glass);
  await expect
    .poll(() => header.evaluate((element) => getComputedStyle(element, "::before").height))
    .toBe(`${PHONE.height}px`);
  await page.getByRole("button", { name: "Close the Menu" }).click();
  await page.getByRole("button", { name: "Open On This Page" }).click();
  await expect(page.getByRole("dialog", { name: "On This Page" })).toBeVisible();
  await expect
    .poll(() => header.evaluate((element) => getComputedStyle(element, "::before").height))
    .toBe(`${PHONE.height}px`);
});

test("the phone's menu fills the screen under the header, its rows as wide as it, Legal a submenu with a way back", async ({
  page,
}) => {
  for (const viewport of [SMALLEST, PHONE, PHONE_SIDEWAYS]) {
    await page.setViewportSize(viewport);
    await page.goto("/en/portfolio");
    await page.waitForLoadState("load");
    const header = page.getByRole("banner");
    const width = await page.evaluate(() => document.documentElement.clientWidth);
    await header.getByRole("button", { name: "Open the Menu" }).click();
    const menu = page.locator("header [id]:has(> nav)");
    const box = (await menu.boundingBox())!;
    const bar = (await header.boundingBox())!;
    const at = `at ${viewport.width}`;
    expect([box.x, Math.round(box.y), box.width, Math.round(box.y + box.height)], at).toEqual([
      0,
      Math.round(bar.height),
      width,
      viewport.height,
    ]);
    expect(await menu.evaluate((element) => getComputedStyle(element).overflowY), at).toBe("auto");
    // The page holds still behind it, its width unchanged (the scrollbar's room kept).
    expect(await page.evaluate(() => document.documentElement.hasAttribute("data-scroll-locked")), at).toBe(true);
    expect(await page.evaluate(() => document.documentElement.clientWidth), at).toBe(width);
    // It covers the side columns' buttons.
    const opener = (await page.getByRole("button", { name: "Open Portfolio" }).boundingBox())!;
    expect(
      await page.evaluate(
        ([x, y]) => !!document.elementFromPoint(x!, y!)?.closest("header"),
        [opener.x + 16, opener.y + 16],
      ),
      at,
    ).toBe(true);
    // Its rows: full-width transparent buttons, the page shown's chosen, as in the desktop bar.
    const portfolio = menu.getByRole("link", { name: "Portfolio" });
    await expect(portfolio).toHaveAttribute("aria-current", "page");
    await expect(portfolio).toHaveAttribute("data-variant", "transparent");
    expect((await portfolio.boundingBox())!.width, at).toBe(width - 32);
    // Legal swaps in its pages after a way back, never indented, and the menu stays open.
    await menu.getByRole("button", { name: "Legal" }).click();
    const license = menu.getByRole("link", { name: "License" });
    await expect(license).toBeVisible();
    expect((await license.boundingBox())!.x, at).toBe(16);
    await menu.getByRole("button", { name: "Back to Main" }).click();
    await expect(menu.getByRole("button", { name: "Legal" })).toBeFocused();
    await menu.getByRole("button", { name: "Legal" }).click();
    await license.click();
    await expect(page).toHaveURL(/\/en\/license$/);
    await expect(menu).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.hasAttribute("data-scroll-locked")), at).toBe(false);
  }
});

test("the menu button swaps its three bars for a cross as the menu opens (out, then in), and back as it closes", async ({
  page,
}) => {
  await page.setViewportSize(PHONE);
  await page.goto("/en");
  await page.waitForLoadState("load");
  const toggle = page.getByRole("banner").locator("[data-menu-toggle]");
  await expect(toggle).toHaveAttribute("data-icon-shown", "menu");
  // Every step it takes, watched from the start: its swap and the icon it shows.
  await toggle.evaluate((element) => {
    const steps: string[] = [];
    Object.assign(window, { swapSteps: steps });
    new MutationObserver(() =>
      steps.push(`${element.getAttribute("data-icon-swap") ?? "done"} ${element.getAttribute("data-icon-shown")}`),
    ).observe(element, { attributes: true, attributeFilter: ["data-icon-swap", "data-icon-shown"] });
  });
  const steps = () => page.evaluate(() => [...new Set((window as unknown as { swapSteps: string[] }).swapSteps)]);
  await toggle.click();
  await expect.poll(steps).toEqual(["out menu", "in close", "done close"]);
  await page.evaluate(() => ((window as unknown as { swapSteps: string[] }).swapSteps.length = 0));
  await toggle.click();
  await expect.poll(steps).toEqual(["out close", "in menu", "done menu"]);
});

test("the side columns' phone buttons are the same three bars, popping in once the page runs, already below the header", async ({
  page,
}) => {
  await page.setViewportSize(PHONE);
  await page.goto("/en/privacy");
  await page.waitForLoadState("load");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.reload();
  await page.waitForLoadState("load");
  const shapes = (svg: Element) => [...svg.querySelectorAll("path")].map((path) => path.getAttribute("d"));
  const bars = await page.getByRole("banner").locator("[data-menu-toggle] svg").evaluate(shapes);
  for (const name of ["Open Legal", "Open On This Page"]) {
    const opener = page.getByRole("button", { name });
    expect(await opener.locator("svg").evaluate(shapes), name).toEqual(bars);
    expect(await opener.evaluate((element) => getComputedStyle(element).animationName), name).toMatch(/presence-in/);
  }
});

test("the communications count pops out the way it popped in when nothing is left unread", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/en");
  // The announcement bar comes in once the page runs: wait until it has settled, or it moves what is clicked.
  await page
    .locator("[data-announcement-bar]")
    .evaluate((bar) => Promise.all(bar.getAnimations().map((animation) => animation.finished)));
  const bell = page.getByRole("banner").getByRole("button", { name: /^Communications/ });
  const count = bell.locator("[data-indicator]");
  await expect(count).toHaveText("2");
  await bell.click();
  const menu = page.getByRole("dialog", { name: /^Communications/ });
  await menu.getByRole("button", { name: "More" }).click();
  // Watched from the start, so its leaving is seen even when it is quick.
  await count.evaluate((element) => {
    new MutationObserver(() => {
      if (element.hasAttribute("data-leaving"))
        document.documentElement.setAttribute("data-count-left", getComputedStyle(element).animationName);
    }).observe(element, { attributes: true });
  });
  await page.getByRole("menuitem", { name: "Mark All as Read" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-count-left", /presence-out/);
  await expect(count).toHaveCount(0);
});

test("sticky parts follow the header: under it while it shows, at the top while it hides or when it never hides", async ({
  page,
}) => {
  await page.setViewportSize(COMPUTER);
  await page.goto("/en");
  await page.waitForLoadState("load");
  // The announcement bar comes in once the page runs: wait until it has settled, or it moves what is measured or clicked.
  await page
    .locator("[data-announcement-bar]")
    .evaluate((bar) => Promise.all(bar.getAnimations().map((animation) => animation.finished)));
  const title = page.locator("[class*=shortcut][class*=title]").first();
  const headerHeight = (await page.getByRole("banner").boundingBox())!.height;
  const column = await title.evaluate((element) => element.parentElement!.getBoundingClientRect().top + scrollY);
  // Down into the column: the header hides, the title sticks at the top.
  for (const step of [0.25, 0.5, 0.75, 1]) await scrollAt(page, (column - 400) * step);
  await scrollAt(page, column + 100);
  expect(await hidden(page)).toBe(true);
  await expect.poll(async () => Math.round((await title.boundingBox())!.y)).toBe(0);
  // A little up: the header shows, the title right under it.
  await scrollAt(page, column + 60);
  expect(await hidden(page)).toBe(false);
  await expect.poll(async () => Math.round((await title.boundingBox())!.y)).toBe(Math.round(headerHeight));
  // Hide Header on Scroll off: always under it.
  await page.evaluate(() => localStorage.setItem("header-hide-on-scroll", "false"));
  await page.reload();
  await page.waitForLoadState("load");
  for (const step of [0.25, 0.5, 0.75, 1]) await scrollAt(page, (column - 400) * step);
  await scrollAt(page, column + 100);
  expect(await hidden(page)).toBe(false);
  await expect.poll(async () => Math.round((await title.boundingBox())!.y)).toBe(Math.round(headerHeight));
});
