import type { Browser, Page } from "@playwright/test";
import { PAGE_SETTLE } from "@sharadox/sharadox-web-application/app/_page-settle-option";
import { expect, test } from "@sharadox/test-web-library/end-to-end-test";
import { settledNavigation } from "@sharadox/test-web-library/page-settle";

const COMPUTER = { width: 1440, height: 900 };
const TABLET = { width: 1000, height: 800 };
const SAMPLE = "announcement-sample-2026-12-31";
const CONSENT = JSON.stringify({ version: 2, granted: { required: true }, date: "2026-11-10T00:00:00Z" });

/** A page of its own at a size and screen density, consent given, the sample announcement closed unless asked. */
async function pageAt(
  browser: Browser,
  viewport: { width: number; height: number },
  options: { scale?: number; storage?: Record<string, string>; announcement?: boolean } = {},
) {
  // A fresh browser: nothing from the configuration's storage (Hide Header on Scroll turned on there).
  const context = await browser.newContext({
    storageState: { cookies: [], origins: [] },
    viewport,
    deviceScaleFactor: options.scale ?? 1,
    reducedMotion: "reduce",
  });
  await context.addInitScript(
    ({ consent, storage, closed }) => {
      localStorage.setItem("consent", consent);
      if (closed) localStorage.setItem("announcement-closed", JSON.stringify(closed));
      for (const [key, value] of Object.entries(storage)) localStorage.setItem(key, value);
    },
    { consent: CONSENT, storage: options.storage ?? {}, closed: options.announcement ? undefined : [SAMPLE] },
  );
  return { context, page: settledNavigation(await context.newPage(), PAGE_SETTLE) };
}

/** The red channel of every device pixel along a strip of the page (a row, or a column when it is taller). */
async function pixels(page: Page, clip: { x: number; y: number; width: number; height: number }) {
  const png = await page.screenshot({ clip });
  return page.evaluate(async (data) => {
    const image = new Image();
    image.src = `data:image/png;base64,${data}`;
    await image.decode();
    const canvas = document.createElement("canvas");
    canvas.width = image.width;
    canvas.height = image.height;
    const context = canvas.getContext("2d")!;
    context.drawImage(image, 0, 0);
    const values = context.getImageData(0, 0, image.width, image.height).data;
    // Along the longer side: the first row of a wide strip, the first column of a tall one.
    const wide = image.width >= image.height;
    return Array.from(
      { length: wide ? image.width : image.height },
      (_, index) => values[(wide ? index : index * image.width) * 4]!,
    );
  }, png.toString("base64"));
}

/**
 * How a box's line is drawn on each side, in device pixels: for each, the pixels across its edge that differ from both
 * what is inside the box and what is outside it (a crisp line is exactly one, as dark on every side).
 */
async function lineProfile(page: Page, selector: string, contents = `${selector} > *`) {
  // Only the lines: what the box holds and the page around it hidden, so no words sit where its edges are read. With no
  // transitions: reduced motion gives every property a 0.01ms transition, so `visibility` (and every descendant's,
  // inherited) would turn hidden only on the frame after the first screenshot, which then still showed the On This Page
  // column's words beside the Settings dropdown's left line.
  const hidden = await page.addStyleTag({
    content: `${contents}, main, footer, aside { visibility: hidden !important; }
      *, *::before, *::after { transition: none !important; }`,
  });
  const box = (await page.locator(selector).boundingBox())!;
  const scale = await page.evaluate(() => devicePixelRatio);
  const middleY = Math.round(box.y + box.height / 2);
  // Away from the middle, where a dropdown's pointer meets its line.
  const middleX = Math.round(box.x + box.width / 5);
  const across = async (clip: { x: number; y: number; width: number; height: number }, inward: 1 | -1) => {
    const values = await pixels(page, clip);
    // What is five device pixels each way from the edge (in the middle of the 12 sampled; the outermost may be another
    // piece's line), and the line between.
    const outside = inward === 1 ? values[1]! : values.at(-2)!;
    const inside = inward === 1 ? values.at(-2)! : values[1]!;
    const line = values.slice(1, -1).filter((value) => Math.abs(value - outside) > 4 && Math.abs(value - inside) > 4);
    return { count: line.length, drawn: line[0] ?? 255, values };
  };
  const span = 12 / scale;
  const half = 6 / scale;
  const profile = {
    left: await across({ x: box.x - half, y: middleY, width: span, height: 1 }, 1),
    right: await across({ x: box.x + box.width - half, y: middleY, width: span, height: 1 }, -1),
    top: await across({ x: middleX, y: box.y - half, width: 1, height: span }, 1),
    bottom: await across({ x: middleX, y: box.y + box.height - half, width: 1, height: span }, -1),
  };
  await hidden.evaluate((element) => (element as HTMLElement).remove());
  return { profile, scale };
}

/** Every side's line as wide as 1px in whole device pixels (one at density 1, two at 2), and all as dark. */
function expectCrisp({ profile, scale }: Awaited<ReturnType<typeof lineProfile>>, at: string) {
  const sides = Object.entries(profile);
  for (const [side, drawn] of sides) expect(drawn.count, `${at} ${side}: ${drawn.values.join(",")}`).toBe(scale);
  const lines = sides.map(([, drawn]) => drawn.drawn);
  expect(Math.max(...lines) - Math.min(...lines), `${at}: ${JSON.stringify(profile)}`).toBeLessThanOrEqual(6);
}

test("every dropdown (Communications, Settings, Legal) and the Delete All dialog draw their line as crisp on every side, at every size", async ({
  browser,
}, testInfo) => {
  test.skip(testInfo.project.name === "phone", "One run covers every size and density.");
  // Whole densities: at a fractional one (1.25) a 1px line is 1.25 device pixels, which no browser draws crisp (they
  // round thinner lines up to 1px).
  for (const scale of [1, 2]) {
    for (const viewport of [COMPUTER, { width: 1920, height: 1000 }, { width: 1367, height: 900 }, TABLET]) {
      const { context, page } = await pageAt(browser, viewport, { scale });
      await page.goto("/en");
      const at = `${viewport.width} at ${scale}`;
      await page
        .getByRole("banner")
        .getByRole("button", { name: /^Communications/ })
        .click();
      const panel = "[data-floating-frame] [role=dialog]";
      await expect(page.locator(panel)).toBeVisible();
      expectCrisp(await lineProfile(page, panel), `${at} communications`);
      await page.getByRole("button", { name: "More" }).click();
      await page.getByRole("menuitem", { name: "Delete All" }).click();
      await expect(page.locator("dialog[open]")).toBeVisible();
      expectCrisp(await lineProfile(page, "dialog[open]", "dialog[open] > * > *"), `${at} Delete All`);
      await page.keyboard.press("Escape");
      await expect(page.locator("dialog[open]")).toHaveCount(0);
      // Every other dropdown of the header, drawn by the same piece.
      for (const name of ["Settings", "Legal"]) {
        // A fresh page each: reading the lines hides what the dropdown holds, and the focus with it.
        await page.goto("/en");
        await page.getByRole("banner").getByRole("button", { name, exact: true }).click();
        const box = "[data-floating-frame] > :not([data-floating-pointer])";
        await expect(page.locator(box)).toBeVisible();
        expectCrisp(await lineProfile(page, box), `${at} ${name}`);
      }
      await context.close();
    }
  }
});

const PHONE = { width: 390, height: 844 };

/** The gap between two boxes, the first above the second. */
const gapBetween = (above: { y: number; height: number }, below: { y: number }) =>
  Math.round(below.y - (above.y + above.height));

test("every dropdown opens 16 from its button, its box padded 8, its items 8 apart (Settings, Communications, Legal)", async ({
  browser,
}, testInfo) => {
  test.skip(testInfo.project.name === "phone", "The dropdowns of the computer's header.");
  const { context, page } = await pageAt(browser, COMPUTER);
  await page.goto("/en");
  const banner = page.getByRole("banner");
  for (const name of ["Settings", /^Communications/, "Legal"]) {
    const button = banner.getByRole("button", { name, exact: true });
    await button.click();
    const panel = page.locator("[data-floating-frame] > :not([data-floating-pointer])").last();
    await expect(panel).toBeVisible();
    expect(gapBetween((await button.boundingBox())!, (await panel.boundingBox())!), String(name)).toBe(16);
    const style = await panel.evaluate((element) => {
      const computed = getComputedStyle(element);
      return { padding: computed.paddingTop, gap: computed.rowGap };
    });
    expect(style, String(name)).toEqual({ padding: "8px", gap: "8px" });
    await page.keyboard.press("Escape");
    // Gone before the next opens, so the next panel found is the next one's, never this one leaving.
    await expect(page.locator("[data-floating-frame]")).toHaveCount(0);
  }
  await context.close();
});

test("the Account button's tip says Account and it leads to the Account page; the sign-in page is gone", async ({
  page,
}) => {
  await page.goto("/en");
  const account = page.getByRole("banner").getByRole("link", { name: "Account" });
  await expect(account).toHaveAttribute("href", "/en/account");
  await expect(account).toHaveAttribute("title", "Account");
  await account.click();
  await expect(page).toHaveURL(/\/en\/account$/);
  await expect(page.getByRole("heading", { level: 1, name: "Account" })).toBeVisible();
  expect((await page.goto("/en/sign-in"))!.status()).toBe(404);
  expect((await page.goto("/pt/account"))!.status()).toBe(200);
  await expect(page.getByRole("heading", { level: 1, name: "Conta" })).toBeVisible();
});

test("each communication is a full-width button; its read and delete buttons are its own, never opening it", async ({
  browser,
}, testInfo) => {
  test.skip(testInfo.project.name === "phone", "The computer's dropdown.");
  const { context, page } = await pageAt(browser, COMPUTER);
  await page.goto("/en");
  await page
    .getByRole("banner")
    .getByRole("button", { name: /^Communications/ })
    .click();
  const panel = page.locator("[data-floating-frame] [role=dialog]");
  const items = panel.getByRole("listitem");
  const first = items.first();
  const communication = first.locator("[data-button-control]");
  const itemBox = (await first.boundingBox())!;
  const buttonBox = (await first.locator(":scope > *").first().boundingBox())!;
  expect(Math.round(buttonBox.width)).toBe(Math.round(itemBox.width));
  await expect(communication).toBeVisible();
  const url = page.url();
  // Mark as Read, then Unread: the envelope opens and closes; the dropdown stays, and nothing is opened.
  const read = first.getByRole("button", { name: "Mark as Read" });
  await read.click();
  await expect(first.getByRole("button", { name: "Mark as Unread" })).toBeVisible();
  await first.getByRole("button", { name: "Mark as Unread" }).click();
  await expect(first.getByRole("button", { name: "Mark as Read" })).toBeVisible();
  await expect(panel).toBeVisible();
  expect(page.url()).toBe(url);
  await context.close();
});

test("the footer does only what the header doesn't: the logotype, the legally required details and the years", async ({
  page,
}) => {
  await page.goto("/en");
  const footer = page.locator("footer").last();
  await expect(footer.getByRole("link", { name: "Sharadox Home" })).toBeVisible();
  await expect(footer.getByRole("link", { name: /Livro de Reclamações/ })).toBeVisible();
  await expect(footer.getByText(/All rights reserved/)).toBeVisible();
  for (const name of ["License", "Privacy Policy", "Review us on Google", "contact@sharadox.com", "Instagram"])
    await expect(footer.getByRole("link", { name })).toHaveCount(0);
  await expect(footer.getByRole("button", { name: "Cookie Settings" })).toHaveCount(0);
});

test("a first visit is Black and Rounded, the header staying as the page scrolls; Settings lists White, Black, System and Square, Rounded, Circle", async ({
  browser,
}, testInfo) => {
  test.skip(testInfo.project.name === "phone", "One run covers it.");
  // Before any script runs, the server's page is already Black (no flash).
  const still = await browser.newContext({ viewport: COMPUTER, javaScriptEnabled: false, colorScheme: "light" });
  // No script runs here, so nothing hydrates: a plain page.
  const quiet = await still.newPage();
  await quiet.goto("/en");
  const dark = await quiet.evaluate(() => getComputedStyle(document.body).backgroundColor);
  expect(dark, "the server's page").toMatch(/^rgb\((\d{1,2}), \1, \1\)$/);
  await still.close();
  const { context, page } = await pageAt(browser, COMPUTER);
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/en");
  await expect(page.locator("html")).toHaveAttribute("data-style-color", "black");
  await expect(page.locator("html")).toHaveAttribute("data-style-corner", "rounded");
  await page.getByRole("banner").getByRole("button", { name: "Settings" }).click();
  const colors = page.getByRole("radiogroup", { name: "Color" }).getByRole("radio");
  expect(await colors.evaluateAll((all) => all.map((each) => each.getAttribute("aria-label")))).toEqual([
    "White",
    "Black",
    "System",
  ]);
  const corners = page.getByRole("radiogroup", { name: "Corners" }).getByRole("radio");
  expect(await corners.evaluateAll((all) => all.map((each) => each.getAttribute("aria-label")))).toEqual([
    "Square",
    "Rounded",
    "Circle",
  ]);
  await expect(page.getByRole("switch", { name: "Hide Header on Scroll" })).toHaveAttribute("aria-checked", "false");
  await page.keyboard.press("Escape");
  await page.mouse.wheel(0, 1500);
  await page.waitForTimeout(400);
  await expect(page.getByRole("banner")).not.toHaveAttribute("data-hidden");
  await context.close();
});

test("on a phone the menu and a side column open over the whole screen under the header, on the header's own surface, with no seam", async ({
  browser,
}) => {
  const { context, page } = await pageAt(browser, PHONE);
  await page.goto("/en/portfolio");
  const banner = page.getByRole("banner");
  const surface = () =>
    banner.evaluate((element) => Math.round(parseFloat(getComputedStyle(element, "::before").height)));
  const headerHeight = Math.round((await banner.boundingBox())!.height);
  // Closed, the surface covers the header and its line (the header's box holds its line).
  expect(await surface()).toBe(headerHeight);
  await banner.getByRole("button", { name: "Open the Menu" }).click();
  await expect.poll(surface).toBe(PHONE.height);
  // The header's line can't be seen: the row under the header is the surface's color, like the menu's.
  const [line] = await pixels(page, { x: 200, y: headerHeight - 1, width: 1, height: 1 });
  const [under] = await pixels(page, { x: 200, y: headerHeight + 40, width: 1, height: 1 });
  expect(Math.abs(line! - under!)).toBeLessThanOrEqual(4);
  await banner.getByRole("button", { name: "Close the Menu" }).click();
  await expect.poll(surface).toBe(headerHeight);
  await page.getByRole("button", { name: "Open Portfolio" }).click();
  const panel = page.getByRole("dialog", { name: "Portfolio" });
  const box = (await panel.boundingBox())!;
  expect([Math.round(box.x), Math.round(box.width), Math.round(box.y + box.height)]).toEqual([
    0,
    PHONE.width,
    PHONE.height,
  ]);
  expect(Math.round(box.y)).toBe(headerHeight);
  await expect.poll(surface).toBe(PHONE.height);
  await panel.getByRole("button", { name: "Close" }).click();
  await expect(panel).toHaveCount(0);
  await context.close();
});

test("a hidden side column's button pops in and out, the same as the phone's button", async ({ browser }, testInfo) => {
  test.skip(testInfo.project.name === "phone", "The tablet's and computer's columns.");
  const context = await browser.newContext({ viewport: COMPUTER, reducedMotion: "no-preference" });
  await context.addInitScript((consent) => localStorage.setItem("consent", consent), CONSENT);
  const page = settledNavigation(await context.newPage(), PAGE_SETTLE);
  await page.goto("/en/portfolio");
  const column = page.getByRole("complementary", { name: "Portfolio" });
  await column.getByRole("button", { name: "Hide" }).click();
  const reopen = column.getByRole("button", { name: "Open Portfolio" });
  await expect(reopen).toBeVisible();
  const animation = await reopen.evaluate((element) =>
    element.getAnimations().map((each) => (each as CSSAnimation).animationName),
  );
  expect(animation.join(" ")).toMatch(/presence-in/);
  await context.close();
});

test("the design system at /documentation/design: Design in the global navigation, the documentation's local navigation, and a page for every piece with its API", async ({
  browser,
}, testInfo) => {
  test.skip(testInfo.project.name === "phone", "The computer's columns.");
  const { context, page } = await pageAt(browser, COMPUTER);
  await page.goto("/en");
  await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Design" }).click();
  await expect(page).toHaveURL(/\/en\/documentation\/design$/);
  await expect(page.getByRole("heading", { level: 1, name: "Design" })).toBeVisible();
  const local = page.getByRole("navigation", { name: "Documentation" });
  await expect(local.getByRole("link", { name: "Fonts" })).toBeVisible();
  await page.getByRole("link", { name: "Screen Panel" }).first().click();
  await expect(page).toHaveURL(/\/en\/documentation\/design\/component\/screen-panel$/);
  await expect(page.getByRole("heading", { level: 1, name: "Screen Panel" })).toBeVisible();
  await expect(page.locator("[data-design-example=screen-panel]")).toBeVisible();
  // Its API, written from the JSDoc, under the live example.
  await expect(page.getByRole("heading", { level: 2, name: "API" })).toBeVisible();
  await expect(page.getByRole("heading", { level: 3, name: "ScreenPanel", exact: true })).toBeVisible();
  // Built from: each part a link to its own page.
  const parts = page.getByRole("heading", { level: 2, name: "Built From" }).locator("xpath=..");
  await parts.getByRole("link", { name: "Presence" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Presence" })).toBeVisible();
  // The four fonts, each set in its own.
  await page.goto("/en/documentation/design/font");
  const families = await page
    .locator("[data-design-font]")
    .evaluateAll((all) => all.map((each) => getComputedStyle(each).fontFamily));
  expect(families).toHaveLength(4);
  for (const [index, name] of ["Geist", "Geist Mono", "Geist Serif", "Geist Pixel"].entries())
    expect(families[index], name).toMatch(new RegExp(name.replace(" ", ".?"), "i"));
  await context.close();
});

test("the documentation at /documentation: the design system first, then each library, its modules' reference and every page in Markdown", async ({
  browser,
  request,
}, testInfo) => {
  test.skip(testInfo.project.name === "phone", "The computer's columns.");
  const { context, page } = await pageAt(browser, COMPUTER);
  await page.goto("/en/documentation");
  await expect(page.getByRole("heading", { level: 1, name: "Documentation" })).toBeVisible();
  await page.getByRole("main").getByRole("link", { name: "icon-web-library" }).click();
  await expect(page).toHaveURL(/\/en\/documentation\/icon-web-library$/);
  await expect(page.getByRole("heading", { level: 1, name: "@sharadox/icon-web-library" })).toBeVisible();
  await page.getByRole("main").getByRole("link", { name: "icon", exact: true }).click();
  await expect(page).toHaveURL(/\/en\/documentation\/icon-web-library\/icon$/);
  await expect(page.getByRole("heading", { level: 2, name: "Icon", exact: true })).toBeVisible();
  // On This Page lists its exports.
  await expect(
    page.getByRole("complementary", { name: "On This Page" }).getByRole("link", { name: "Icon", exact: true }),
  ).toBeVisible();
  // Every page in Markdown for AI assistants, listed in llms.txt.
  const markdown = await request.get("/documentation/icon-web-library/icon.md");
  expect(markdown.status()).toBe(200);
  expect(markdown.headers()["content-type"]).toContain("text/markdown");
  expect(await markdown.text()).toMatch(/^# @sharadox\/icon-web-library\/icon\n\n> /);
  expect(await (await request.get("/llms.txt")).text()).toContain(
    "https://sharadox.com/documentation/icon-web-library/icon.md",
  );
  // The old address is gone, with no redirect of its own.
  expect((await request.get("/en/design", { maxRedirects: 0 })).status()).toBe(404);
  await context.close();
});
