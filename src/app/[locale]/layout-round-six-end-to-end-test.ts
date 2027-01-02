import type { Browser, Locator, Page } from "@playwright/test";
import { ICON_PATHS } from "@sharadox/icon-web-library/icon-path";
import { PAGE_SETTLE } from "@sharadox/sharadox-web-application/app/_page-settle-option";
import { expect, test } from "@sharadox/test-web-library/end-to-end-test";
import { settledNavigation } from "@sharadox/test-web-library/page-settle";

const PHONE = { width: 390, height: 844 };
const SMALLEST = { width: 320, height: 640 };
const PHONE_SIDEWAYS = { width: 640, height: 320 };
const TABLET = { width: 1000, height: 800 };
const COMPUTER = { width: 1440, height: 900 };
const EXACT = { width: 1280, height: 800 };
const JUST_WIDER = { width: 1300, height: 800 };
const WIDE = { width: 2560, height: 1200 };

const PROJECT = "/en/portfolio/luis-pires-decor-website-and-rebranding";
const PAGES = ["/en", "/en/portfolio", PROJECT, "/en/privacy", "/en/license", "/en/account", "/en/nothing-here"];
const SAMPLE = "announcement-sample-2026-12-31";

/** Reads the page in right-to-left text, as a right-to-left language would. */
async function readRightToLeft(page: Page) {
  await page.evaluate(() => {
    document.documentElement.setAttribute("dir", "rtl");
    document.documentElement.setAttribute("lang", "ar");
  });
  // Let the browser draw a frame first: changed at once, logical borders may still be mapped for the old direction.
  await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
}

/** A page of its own in a corner style, the visitor's consent already given; the sample announcement shown or not. */
async function pageWith(browser: Browser, corner: string, announcement = false) {
  const context = await browser.newContext({ viewport: COMPUTER });
  await context.addInitScript(
    ({ chosen, closed }) => {
      localStorage.setItem(
        "consent",
        JSON.stringify({ version: 2, granted: { required: true }, date: "2026-11-10T00:00:00Z" }),
      );
      localStorage.setItem("style-corner", JSON.stringify(chosen));
      if (closed) localStorage.setItem("announcement-closed", JSON.stringify(closed));
    },
    { chosen: corner, closed: announcement ? undefined : ["announcement-sample-2026-12-31"] },
  );
  return { context, page: settledNavigation(await context.newPage(), PAGE_SETTLE) };
}

/** Whether a button shows an icon: its drawing (the one shown, for an icon following the reading direction) is it. */
async function shows(button: Locator, name: keyof typeof ICON_PATHS) {
  const drawn = await button.evaluate((element) =>
    [...element.querySelectorAll("svg path")]
      .filter((path) => path.getBoundingClientRect().width > 0)
      .map((path) => path.getAttribute("d")),
  );
  const wanted = Object.values(ICON_PATHS[name] as Record<string, string | string[]>).flat();
  return drawn.length > 0 && drawn.every((path) => wanted.includes(path!));
}

test("the outer side lines show only while the page doesn't touch the screen's edges; the content has none, each column one on its content's side", async ({
  page,
}) => {
  for (const direction of ["ltr", "rtl"]) {
    for (const viewport of [WIDE, COMPUTER, JUST_WIDER, EXACT, TABLET, PHONE, SMALLEST, PHONE_SIDEWAYS]) {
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
            const room = document.querySelector("header")!.nextElementSibling!;
            const body = room.firstElementChild!;
            const outer = getComputedStyle(body, "::after");
            const box = body.getBoundingClientRect();
            const sides = (element: Element) => {
              const style = getComputedStyle(element);
              return [style.borderLeftWidth, style.borderRightWidth];
            };
            return {
              direction: getComputedStyle(body).direction,
              room: room.clientWidth,
              // Measured against the room's own box, so a page still settling its scrollbar doesn't count as a gap.
              touching:
                box.left <= room.getBoundingClientRect().left + 0.5 &&
                box.right >= room.getBoundingClientRect().left + room.clientWidth - 0.5,
              box: [box.left, box.right],
              outer: [outer.borderLeftWidth, outer.borderRightWidth],
              content: [...document.querySelectorAll("[data-content]")].map(sides),
              columns: [...document.querySelectorAll("aside")]
                .filter((aside) => aside.getBoundingClientRect().width > 0)
                .map((aside) => ({
                  side: aside.getAttribute("data-side"),
                  direction: getComputedStyle(aside).direction,
                  lines: sides(aside),
                })),
            };
          });
          const shown = lines.room > 1280;
          // (Turned right to left after loading, the browser moves the scrollbar without laying the page out again.)
          if (lines.direction === "ltr") expect(lines.touching, `${at}: ${JSON.stringify(lines)}`).toBe(!shown);
          expect(lines.outer, at).toEqual(shown ? ["1px", "1px"] : ["0px", "0px"]);
          for (const content of lines.content) expect(content, at).toEqual(["0px", "0px"]);
          for (const column of lines.columns) {
            // A start column's content side is its right in left-to-right text.
            // (Read from the column itself as it is measured: the page's own script may still set its direction back as it starts.)
            const right = (column.side === "start") === (column.direction === "ltr");
            expect(column.lines, `${at} ${column.side}: ${JSON.stringify(lines)}`).toEqual(
              right ? ["0px", "1px"] : ["1px", "0px"],
            );
          }
        }).toPass({ timeout: 10_000 });
      }
    }
  }
});

test("the announcement sits in the header over its row: filled in the brand color, 32 high, the X at the end", async ({
  browser,
}) => {
  for (const corner of ["square", "rounded", "circle"]) {
    const { context, page } = await pageWith(browser, corner, true);
    for (const direction of ["ltr", "rtl"]) {
      for (const viewport of [WIDE, COMPUTER, TABLET, PHONE, SMALLEST, PHONE_SIDEWAYS]) {
        await page.setViewportSize(viewport);
        await page.goto("/en/privacy");
        if (direction === "rtl") await readRightToLeft(page);
        const at = `${corner} ${direction} at ${viewport.width}`;
        const header = page.getByRole("banner");
        const bar = header.getByRole("region", { name: "Announcement" });
        await expect(bar, at).toBeVisible();
        const place = await bar.evaluate((element) => {
          const header = element.closest("header")!;
          const row = element.firstElementChild!;
          const rowBox = row.getBoundingClientRect();
          const headerRow = element.nextElementSibling!.getBoundingClientRect();
          const close = row.lastElementChild!.getBoundingClientRect();
          const text = row.firstElementChild!.getBoundingClientRect();
          return {
            first: header.firstElementChild === element,
            radius: getComputedStyle(element).borderTopLeftRadius,
            row: [rowBox.left, rowBox.width, rowBox.height],
            headerRow: [headerRow.left, headerRow.width],
            close: [close.width, close.height],
            // The X at the end, the words from the start, in the reading direction.
            closeAtEnd:
              getComputedStyle(element).direction === "rtl" ? close.left < text.left : close.right > text.right,
            inside: close.right <= innerWidth && close.left >= 0,
          };
        });
        expect(place.first, at).toBe(true);
        expect(place.radius, at).toBe("0px");
        // Wrapped like the header's row, 32 high when its words fit one line.
        expect([place.row[0], place.row[1]], at).toEqual(place.headerRow);
        expect(place.row[2], at).toBeGreaterThanOrEqual(32);
        if (viewport.width >= 768) expect(place.row[2], at).toBe(32);
        expect(place.close, at).toEqual([32, 32]);
        expect(place.closeAtEnd, at).toBe(true);
        expect(place.inside, at).toBe(true);
        expect(await shows(bar.getByRole("button", { name: "Close the Announcement" }), "close"), at).toBe(true);
        await expect(bar.getByRole("button", { name: "Close the Announcement" }), at).toHaveAttribute(
          "title",
          "Close the Announcement",
        );
        // In the brand color, its words in the text on it.
        const colors = await bar.evaluate((element) => [
          getComputedStyle(element).backgroundColor,
          getComputedStyle(element).color,
        ]);
        expect(colors[0], at).not.toBe(colors[1]);
        expect(colors[0], at).not.toBe("rgba(0, 0, 0, 0)");
      }
    }
    await context.close();
  }
});

test("the announcement hides and shows with the header, and closing it (by mouse or keyboard) is remembered", async ({
  browser,
}) => {
  const { context, page } = await pageWith(browser, "rounded", true);
  await page.goto("/en/privacy");
  const header = page.getByRole("banner");
  const bar = header.getByRole("region", { name: "Announcement" });
  await expect(bar).toBeVisible();
  // The header counts it: what sits under the header starts under it.
  const block = await page.evaluate(() =>
    getComputedStyle(document.documentElement).getPropertyValue("--application-header-block-size"),
  );
  expect(parseFloat(block)).toBe(Math.round((await header.boundingBox())!.height));
  await page.mouse.wheel(0, 800);
  await expect(header).toHaveAttribute("data-hidden", "");
  await expect
    .poll(async () => (await bar.boundingBox())!.y + (await bar.boundingBox())!.height)
    .toBeLessThanOrEqual(0);
  await page.mouse.wheel(0, -200);
  await expect(header).not.toHaveAttribute("data-hidden", "");
  await expect.poll(async () => (await bar.boundingBox())!.y).toBe(0);
  // By the keyboard: the X takes the focus, Enter closes it.
  await bar.getByRole("button", { name: "Close the Announcement" }).focus();
  await page.keyboard.press("Enter");
  await expect(bar).toHaveCount(0);
  expect(await page.evaluate(() => localStorage.getItem("announcement-closed"))).toBe(JSON.stringify([SAMPLE]));
  await page.reload();
  await page.waitForLoadState("load");
  await expect(header.getByRole("region", { name: "Announcement" })).toHaveCount(0);
  await context.close();
});

test("the cookie panel and the privacy policy tell about the announcements closed", async ({ page }) => {
  await page.goto("/en/privacy");
  await expect(page.locator("main")).toContainText("the announcements you closed");
  await page.getByRole("banner").getByRole("button", { name: "Settings", exact: true }).click();
  await page.getByRole("button", { name: "Cookie Settings" }).click();
  await expect(page.getByText("announcement-closed")).toBeVisible();
});

test("Communications' More opens the same dropdown as every other: its outlined box and its pointer, in every corner style", async ({
  browser,
}) => {
  for (const corner of ["square", "rounded", "circle"]) {
    const { context, page } = await pageWith(browser, corner);
    for (const viewport of [COMPUTER, TABLET, PHONE, SMALLEST]) {
      await page.setViewportSize(viewport);
      await page.goto("/en");
      await page.waitForLoadState("load");
      const at = `${corner} at ${viewport.width}`;
      await page
        .getByRole("banner")
        .getByRole("button", { name: /^Communications/ })
        .click();
      const more = page.getByRole("dialog", { name: /^Communications/ }).getByRole("button", { name: "More" });
      await more.click();
      const menu = page.getByRole("menu");
      await expect(menu, at).toBeVisible();
      await page.waitForTimeout(400);
      const look = await menu.evaluate((element) => {
        const style = getComputedStyle(element);
        const frame = element.parentElement!;
        const pointer = frame.querySelector(":scope > [data-floating-pointer]")!;
        const pointerBox = pointer.getBoundingClientRect();
        return {
          framed: frame.hasAttribute("data-floating-frame"),
          line: [style.outlineWidth, style.outlineStyle],
          background: style.backgroundColor,
          pointer: [pointerBox.width, pointerBox.height, pointerBox.left + pointerBox.width / 2],
          pointerColor: getComputedStyle(pointer).getPropertyValue("--floating-pointer-color"),
          outlineColor: style.outlineColor,
        };
      });
      expect(look.framed, at).toBe(true);
      expect(look.line, at).toEqual(["1px", "solid"]);
      expect(look.background, at).not.toBe("rgba(0, 0, 0, 0)");
      expect(look.pointer[0], at).toBeGreaterThan(0);
      expect(look.pointerColor.trim(), at).toBe(look.outlineColor);
      // Its pointer aims at the More button.
      const button = (await more.boundingBox())!;
      expect(Math.abs(look.pointer[2]! - (button.x + button.width / 2)), at).toBeLessThanOrEqual(1);
      await page.keyboard.press("Escape");
    }
    await context.close();
  }
});

test("the side columns: Fold a single chevron toward the outer edge, Open back in, Hide a cross; hidden or on a phone, three bars", async ({
  browser,
}) => {
  for (const corner of ["square", "rounded", "circle"]) {
    const { context, page } = await pageWith(browser, corner);
    for (const direction of ["ltr", "rtl"]) {
      await page.setViewportSize(COMPUTER);
      await page.goto(PROJECT);
      await page.evaluate(() => {
        for (const key of Object.keys(localStorage)) if (/-state-|-width$/.test(key)) localStorage.removeItem(key);
      });
      await page.reload();
      if (direction === "rtl") await readRightToLeft(page);
      const at = `${corner} ${direction}`;
      const physical = (side: "start" | "end") =>
        (side === "start") === (direction === "ltr") ? "chevron-left" : "chevron-right";
      const flipped = (side: "start" | "end") => (physical(side) === "chevron-left" ? "chevron-right" : "chevron-left");
      for (const side of ["start", "end"] as const) {
        const column = page.locator(`aside[data-side='${side}']`);
        expect(await shows(column.getByRole("button", { name: "Fold" }), physical(side)), `${at} ${side}`).toBe(true);
        expect(await shows(column.getByRole("button", { name: "Hide" }), "close"), `${at} ${side}`).toBe(true);
        await column.getByRole("button", { name: "Fold" }).click();
        expect(await shows(column.getByRole("button", { name: "Open", exact: true }), flipped(side)), at).toBe(true);
        await column.getByRole("button", { name: "Open", exact: true }).click();
        await column.getByRole("button", { name: "Hide" }).click();
        const reopen = column.getByRole("button", { name: /^Open / });
        expect(await shows(reopen, "menu"), `${at} ${side}`).toBe(true);
        await reopen.click();
        await expect(column).toHaveAttribute("data-state", "open");
      }
    }
    for (const viewport of [PHONE, SMALLEST, PHONE_SIDEWAYS]) {
      await page.setViewportSize(viewport);
      await page.goto(PROJECT);
      for (const name of ["Open Portfolio", "Open On This Page"])
        expect(await shows(page.getByRole("button", { name }), "menu"), `${corner} ${viewport.width} ${name}`).toBe(
          true,
        );
    }
    await context.close();
  }
});

test("in a submenu the back row is gone: an arrow icon button sits before the small title naming the submenu", async ({
  page,
}) => {
  for (const viewport of [COMPUTER, EXACT, TABLET]) {
    await page.setViewportSize(viewport);
    await page.goto(PROJECT);
    const column = page.locator("aside[data-side='start']");
    const navigation = page.getByRole("navigation", { name: "Portfolio" });
    const back = column.getByRole("button", { name: "Back to Portfolio" });
    await expect(back).toBeVisible();
    await expect(navigation.getByRole("button", { name: /^Back/ })).toHaveCount(0);
    expect(await shows(back, "arrow-left")).toBe(true);
    await expect(back).toHaveAttribute("title", "Back to Portfolio");
    // The top row: the arrow, then the title (the submenu's name), then Fold and Hide, 32 each.
    const row = await back.evaluate((element) => {
      const bar = element.parentElement!;
      return {
        first: bar.firstElementChild === element,
        words: bar.textContent,
        size: element.getBoundingClientRect().width,
      };
    });
    expect(row).toEqual({ first: true, words: "Luis Pires Decor", size: 32 });
    // By the keyboard: Enter goes back, the focus on the submenu's row.
    await back.focus();
    await page.keyboard.press("Enter");
    await expect(navigation.getByRole("link", { name: "All Projects" })).toBeVisible();
    await expect(navigation.getByRole("button", { name: "Luis Pires Decor" })).toBeFocused();
    await expect(column.getByRole("button", { name: /^Back/ })).toHaveCount(0);
    await page.keyboard.press("Enter");
    await expect(column.getByRole("button", { name: "Back to Portfolio" })).toBeFocused();
  }
  // On a phone: the drawer's first row, and the menu's.
  for (const viewport of [PHONE, SMALLEST]) {
    await page.setViewportSize(viewport);
    await page.goto(PROJECT);
    await page.getByRole("button", { name: "Open Portfolio" }).click();
    const drawer = page.getByRole("dialog", { name: "Portfolio" });
    const back = drawer.getByRole("button", { name: "Back to Portfolio" });
    await expect(back).toBeVisible();
    expect(await back.evaluate((element) => element.parentElement!.textContent)).toBe("Luis Pires Decor");
    await page.keyboard.press("Escape");
    await page.goto("/en/privacy");
    await page.getByRole("button", { name: "Open the Menu" }).click();
    const menu = page.getByRole("banner").getByRole("navigation", { name: "Main" });
    const menuBack = menu.getByRole("button", { name: "Back to Main" });
    await expect(menuBack).toBeVisible();
    expect(await shows(menuBack, "arrow-left")).toBe(true);
    expect(await menuBack.evaluate((element) => element.parentElement!.textContent)).toBe("Legal");
    await menuBack.click();
    await expect(menu.getByRole("button", { name: /^Back/ })).toHaveCount(0);
  }
});
