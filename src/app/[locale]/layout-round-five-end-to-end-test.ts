import type { Browser, Page } from "@playwright/test";
import { PAGE_SETTLE } from "@sharadox/sharadox-web-application/app/_page-settle-option";
import { expect, test } from "@sharadox/test-web-library/end-to-end-test";
import { settledNavigation } from "@sharadox/test-web-library/page-settle";

const PHONE = { width: 390, height: 844 };
const SMALLEST = { width: 320, height: 640 };
const PHONE_SIDEWAYS = { width: 640, height: 320 };
const TABLET = { width: 1000, height: 800 };
const COMPUTER = { width: 1440, height: 900 };
const EXACT = { width: 1280, height: 800 };
const WIDE = { width: 2560, height: 1200 };

const PAGES = [
  "/en",
  "/en/portfolio",
  "/en/portfolio/luis-pires-decor",
  "/en/privacy",
  "/en/license",
  "/en/account",
  "/en/nothing-here",
];

/** Reads the page in right-to-left text, as a right-to-left language would. */
async function readRightToLeft(page: Page) {
  await page.evaluate(() => {
    document.documentElement.setAttribute("dir", "rtl");
    document.documentElement.setAttribute("lang", "ar");
  });
}

/** A page of its own at a screen density (device pixels to a CSS pixel), the visitor's consent already given. */
async function pageAt(browser: Browser, deviceScaleFactor: number, corner?: string) {
  const context = await browser.newContext({ viewport: COMPUTER, deviceScaleFactor });
  await context.addInitScript((chosen) => {
    localStorage.setItem(
      "consent",
      JSON.stringify({ version: 2, granted: { required: true }, date: "2026-11-10T00:00:00Z" }),
    );
    if (chosen) localStorage.setItem("style-corner", JSON.stringify(chosen));
  }, corner);
  return { context, page: settledNavigation(await context.newPage(), PAGE_SETTLE) };
}

/** The open floating box's place and size in device pixels, and its line's width on each side. */
async function floatingBox(page: Page, selector: string) {
  return page.locator(selector).evaluate((element) => {
    const box = element.getBoundingClientRect();
    const style = getComputedStyle(element);
    const line = parseFloat(style.outlineWidth) > 0 ? [style.outlineWidth] : [];
    return {
      device: [box.left, box.top, box.right, box.bottom].map((each) => each * devicePixelRatio),
      sides: [style.borderTopWidth, style.borderRightWidth, style.borderBottomWidth, style.borderLeftWidth, ...line],
    };
  });
}

/** Whether every value is a whole number (within the browser's own rounding). */
const whole = (values: number[]) => values.every((value) => Math.abs(value - Math.round(value)) < 0.01);

test("every floating box sits on whole device pixels, its line as wide on every side, on normal and dense screens", async ({
  browser,
}) => {
  // Two densities, three corner styles, four sizes, every dropdown: longer than one page's test.
  test.setTimeout(300_000);
  for (const density of [1, 2]) {
    for (const corner of ["square", "rounded", "circle"]) {
      const { context, page } = await pageAt(browser, density, corner);
      for (const viewport of [COMPUTER, EXACT, TABLET, PHONE]) {
        await page.setViewportSize(viewport);
        await page.goto("/en/privacy");
        await page.waitForLoadState("load");
        const names: (string | RegExp)[] = ["Settings", /^Communications/, ...(viewport.width < 768 ? [] : ["Legal"])];
        for (const name of names) {
          await page
            .getByRole("banner")
            .getByRole("button", { name, exact: typeof name === "string" })
            .click();
          const at = `${name} at ${viewport.width}, density ${density}, ${corner}`;
          const selector = "[data-floating-frame]:not([data-leaving]) > [role=dialog]";
          await expect(page.locator(selector), at).toBeVisible();
          await page.waitForTimeout(400);
          const { device, sides } = await floatingBox(page, selector);
          expect(whole(device), `${at}: ${device.join(", ")}`).toBe(true);
          expect(new Set(sides).size, `${at}: ${sides.join(", ")}`).toBe(1);
          await page.keyboard.press("Escape");
        }
      }
      // A dialog (Delete All's question) and a phone's side column panel.
      await page.setViewportSize(COMPUTER);
      await page.goto("/en");
      await page.waitForLoadState("load");
      await page
        .getByRole("banner")
        .getByRole("button", { name: /^Communications/ })
        .click();
      await page
        .getByRole("dialog", { name: /^Communications/ })
        .getByRole("button", { name: "More" })
        .click();
      await page.getByRole("menuitem", { name: "Delete All" }).click();
      await expect(page.getByRole("dialog", { name: "Delete All Communications?" })).toBeVisible();
      await page.waitForTimeout(400);
      const dialog = await floatingBox(page, "dialog[open] > *");
      expect(whole(dialog.device), `dialog at density ${density}: ${dialog.device.join(", ")}`).toBe(true);
      expect(new Set(dialog.sides).size).toBe(1);
      await page.keyboard.press("Escape");
      await page.setViewportSize(PHONE);
      await page.goto("/en/privacy");
      await page.waitForLoadState("load");
      await page.getByRole("button", { name: "Open On This Page" }).click();
      await page.waitForTimeout(400);
      // A side column's panel, over the whole screen.
      const drawer = await floatingBox(page, "[role=dialog][aria-label='On This Page']");
      expect(whole(drawer.device), `panel at density ${density}: ${drawer.device.join(", ")}`).toBe(true);
      await context.close();
    }
  }
});

test("a dropdown and its pointer are one element: one movement, one scale and one fade, growing out of the pointer's tip", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  for (const direction of ["ltr", "rtl"]) {
    for (const viewport of [COMPUTER, WIDE, SMALLEST]) {
      await page.setViewportSize(viewport);
      await page.goto("/en/privacy");
      await page.waitForLoadState("load");
      if (direction === "rtl") await readRightToLeft(page);
      // Settings sits by the screen's end: its box is moved to stay 16 from the edge, the pointer still on the button.
      const button = page.getByRole("banner").getByRole("button", { name: "Settings", exact: true });
      await button.click();
      const at = `${direction} at ${viewport.width}`;
      const frame = page.locator("[data-floating-frame]:not([data-leaving])");
      // Caught mid-way: the frame holds the pointer and the panel, scaling from the pointer's tip as they fade alike.
      const caught = await frame.evaluate((element) => {
        for (const animation of element.getAnimations({ subtree: true })) {
          animation.pause();
          animation.currentTime = 60;
        }
        const pointer = element.querySelector(":scope > [data-floating-pointer]")!;
        const panel = element.querySelector(":scope > [role=dialog]")!;
        const own = getComputedStyle(element);
        return {
          scale: new DOMMatrix(own.transform).a,
          origin: own.transformOrigin.split(" ").map(parseFloat),
          pointerCenter: parseFloat(getComputedStyle(pointer).left) + 8,
          fades: [getComputedStyle(pointer).opacity, getComputedStyle(panel).opacity],
          panelMoves: [getComputedStyle(panel).transform, getComputedStyle(pointer).transform],
          ownOpacity: own.opacity,
        };
      });
      expect(caught.scale, at).toBeGreaterThan(0.9);
      expect(caught.scale, at).toBeLessThan(1);
      expect(caught.origin[0], at).toBeCloseTo(caught.pointerCenter, 0);
      expect(caught.origin[1], at).toBe(-8);
      expect(caught.fades[0], at).toBe(caught.fades[1]);
      expect(Number(caught.fades[0]), at).toBeLessThan(1);
      // Neither moves on its own, and the frame itself stays opaque (a see-through frame would lose the panel's blur).
      expect(caught.panelMoves[0], at).toBe("none");
      expect(caught.ownOpacity, at).toBe("1");
      await frame.evaluate((element) => element.getAnimations({ subtree: true }).forEach((each) => each.finish()));
      // The pointer aims at the button though the box was moved.
      const pointer = (await frame.locator(":scope > [data-floating-pointer]").boundingBox())!;
      const trigger = (await button.boundingBox())!;
      expect(Math.abs(pointer.x + pointer.width / 2 - (trigger.x + trigger.width / 2)), at).toBeLessThanOrEqual(1);
      // Leaving: the frame, as one, the way it came.
      await page.keyboard.press("Escape");
      await expect(page.locator("[data-floating-frame][data-leaving]")).toHaveCount(1);
      await expect(page.locator("[data-floating-frame]")).toHaveCount(0);
    }
  }
});

test("the column lines meet the header's and the footer's lines on every page, at every width, in either direction", async ({
  page,
}) => {
  for (const direction of ["ltr", "rtl"]) {
    for (const viewport of [WIDE, COMPUTER, EXACT, TABLET, PHONE, SMALLEST, PHONE_SIDEWAYS]) {
      await page.setViewportSize(viewport);
      for (const path of PAGES) {
        await page.goto(path);
        await page.waitForLoadState("load");
        if (direction === "rtl") await readRightToLeft(page);
        const at = `${path} at ${viewport.width} ${direction}`;
        await expect(page.getByRole("contentinfo"), at).toBeAttached();
        // Measured again until it holds: the page may still be settling its scrollbar or direction as it is read.
        await expect(async () => {
          const lines = await page.evaluate(() => {
            const header = document.querySelector("header")!.getBoundingClientRect();
            const footer = document.querySelector("footer")!.getBoundingClientRect();
            const body = document.querySelector("main")!.closest("[data-content]")!.parentElement!;
            const outer = body.parentElement!.closest("[data-content]")?.parentElement ?? body;
            // Its outer lines, drawn over its edges (taking no room).
            const style = getComputedStyle(outer, "::after");
            const box = outer.getBoundingClientRect();
            const columns = [...outer.querySelectorAll("aside")]
              .filter((aside) => aside.getBoundingClientRect().width > 0)
              .map((aside) => aside.getBoundingClientRect());
            return {
              gapAbove: box.top + scrollY - (header.bottom + scrollY),
              gapBelow: footer.top + scrollY - (box.bottom + scrollY),
              outerLines: [style.borderLeftWidth, style.borderRightWidth, style.borderLeftStyle],
              touching:
                box.left <= 0.5 && box.right >= document.querySelector("header")!.nextElementSibling!.clientWidth - 0.5,
              columns: columns.map((column) => [column.top - box.top, column.bottom - box.bottom]),
            };
          });
          expect(lines.gapAbove, at).toBeCloseTo(0, 1);
          expect(lines.gapBelow, at).toBeCloseTo(0, 1);
          // Its outer lines only while it doesn't touch the screen's edges (round six).
          expect(lines.outerLines, at).toEqual(lines.touching ? ["0px", "0px", "solid"] : ["1px", "1px", "solid"]);
          for (const [top, bottom] of lines.columns) {
            expect(top, at).toBeCloseTo(0, 1);
            expect(bottom, at).toBeCloseTo(0, 1);
          }
        }).toPass({ timeout: 10_000 });
      }
    }
  }
});

test("the content is a box like each column: its lines, then 16 of padding; framed sections reach its lines and its top", async ({
  page,
}) => {
  for (const viewport of [COMPUTER, TABLET, PHONE]) {
    await page.setViewportSize(viewport);
    for (const path of ["/en", "/en/privacy", "/en/portfolio", "/en/nothing-here", "/en/account"]) {
      await page.goto(path);
      await page.waitForLoadState("load");
      const at = `${path} at ${viewport.width}`;
      const content = await page.locator("main#content").evaluate((main) => {
        const box = main.getBoundingClientRect();
        const first = main.firstElementChild!;
        const own = first.getBoundingClientRect();
        return {
          padding: getComputedStyle(main).padding,
          fullBleed: first.hasAttribute("data-full-bleed"),
          first: [own.left - box.left, box.right - own.right, own.top - box.top],
          sideLines: [getComputedStyle(first).borderLeftWidth, getComputedStyle(first).borderRightWidth],
        };
      });
      expect(content.padding, at).toBe("16px");
      // A framed section: edge to edge between the lines, from the header's line, its own side lines given way.
      if (content.fullBleed) {
        expect(content.first, at).toEqual([0, 0, 0]);
        expect(content.sideLines, at).toEqual(["0px", "0px"]);
      } else expect(content.first, at).toEqual([16, 16, 16]);
    }
  }
});

test("the footer is built as the header is: one box, 1280 at most, its own 16 of padding, lined up with the header's row", async ({
  page,
}) => {
  for (const viewport of [WIDE, COMPUTER, EXACT, TABLET, PHONE, SMALLEST]) {
    await page.setViewportSize(viewport);
    await page.goto("/en/privacy");
    await page.waitForLoadState("load");
    const at = `at ${viewport.width}`;
    const boxes = await page.evaluate(() => {
      const describe = (element: Element) => {
        const style = getComputedStyle(element);
        const box = element.getBoundingClientRect();
        return { left: box.left, width: box.width, padding: style.padding, sizing: style.boxSizing };
      };
      const footer = document.querySelector("footer")!;
      const row = document.querySelector("header > div")!;
      return {
        footer: { ...describe(footer), children: footer.children.length },
        box: describe(footer.firstElementChild!),
        row: describe(row),
        sections: getComputedStyle(footer.firstElementChild!.firstElementChild!).rowGap,
      };
    });
    expect(boxes.footer.padding, at).toBe("0px");
    expect(boxes.footer.children, at).toBe(1);
    expect(boxes.box.padding, at).toBe("16px");
    expect(boxes.box.sizing, at).toBe("border-box");
    expect(boxes.box.width, at).toBeLessThanOrEqual(1280);
    expect([boxes.box.left, boxes.box.width], at).toEqual([boxes.row.left, boxes.row.width]);
    expect(boxes.sections, at).toBe("16px");
  }
});

test("the phone's menu and a side column's full-screen panel fade in and out where they stand, never sliding", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  for (const viewport of [PHONE, SMALLEST, PHONE_SIDEWAYS]) {
    await page.setViewportSize(viewport);
    await page.goto("/en/privacy");
    await page.waitForLoadState("load");
    const at = `at ${viewport.width}`;
    /** Every running animation's keyframes on and inside an element, paused half-way: what they change. */
    const halfway = (selector: string) =>
      page.locator(selector).evaluate((element) =>
        element.getAnimations({ subtree: true }).map((animation) => {
          animation.pause();
          animation.currentTime = 100;
          const target = (animation.effect as KeyframeEffect).target as HTMLElement;
          const style = getComputedStyle(target);
          return { translate: style.translate, transform: style.transform, opacity: style.opacity };
        }),
      );
    await page.getByRole("button", { name: "Open the Menu" }).click();
    const opening = await halfway("header [id]:has(> nav)");
    expect(opening.length, at).toBeGreaterThan(0);
    expect(
      opening.some((each) => Number(each.opacity) < 1),
      at,
    ).toBe(true);
    // No movement: nothing translated (an unset move resolves to 0px) or transformed.
    for (const each of opening) {
      expect(["none", "0px"], at).toContain(each.translate);
      expect(each.transform, at).toBe("none");
    }
    await page
      .locator("header [id]:has(> nav)")
      .evaluate((element) => element.getAnimations().forEach((animation) => animation.finish()));
    await page.getByRole("button", { name: "Close the Menu" }).click();
    await expect(page.locator("header [id][data-leaving]")).toHaveCount(1);
    await expect(page.locator("header [id]:has(> nav)")).toHaveCount(0);
    // A side column's panel over the whole screen.
    await page.getByRole("button", { name: "Open On This Page" }).click();
    const drawer = await halfway("[role=dialog][aria-label='On This Page']");
    expect(
      drawer.some((each) => Number(each.opacity) < 1),
      at,
    ).toBe(true);
    for (const each of drawer) expect(each.transform, at).toBe("none");
    // Only ever moved by less than a pixel, onto whole pixels.
    for (const each of drawer)
      for (const length of each.translate === "none" ? [] : each.translate.split(" "))
        expect(Math.abs(parseFloat(length)), at).toBeLessThan(1);
  }
});
