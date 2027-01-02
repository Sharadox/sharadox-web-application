import type { Page } from "@playwright/test";
import { PAGE_SETTLE } from "@sharadox/sharadox-web-application/app/_page-settle-option";
import { expect, test } from "@sharadox/test-web-library/end-to-end-test";
import { settledNavigation } from "@sharadox/test-web-library/page-settle";
import { describeConsumerNotices } from "@sharadox/test-web-library/consumer-notice-suite";
import { describeSocialImages } from "@sharadox/test-web-library/social-image-suite";
import { SOCIAL_IMAGES } from "@sharadox/metadata-web-library/social-image";
import { branchAddress } from "@sharadox/metadata-web-library/branch-address";
import { buildEnvironment } from "@sharadox/playwright-configuration-web-library/build-environment";
import { LOCALES } from "@sharadox/sharadox-web-library/content/locale";
import { describeInstallability } from "@sharadox/test-web-library/installability-suite";
import { describeSearchEngine } from "@sharadox/test-web-library/search-engine-suite";
import { describeShareCards } from "@sharadox/test-web-library/share-card-suite";
import { translate } from "@sharadox/internationalization-web-library/translate";
import { sitePage } from "@sharadox/sharadox-web-library/content/page";
import { DESIGN } from "@sharadox/sharadox-web-library/content/design";
import { PORTFOLIO } from "@sharadox/sharadox-web-library/content/portfolio";
import { SITE } from "@sharadox/sharadox-web-library/content/site";

/**
 * The address the tested build's pages name: sharadox.com, or on a preview its branch's own (continuous integration
 * tests the very build it deploys).
 */
const ORIGIN = branchAddress("https://sharadox.com", buildEnvironment());

describeSearchEngine({
  origin: ORIGIN,
  structuredDataTypes: ["Organization", "WebSite"],
  pages: [
    { path: "/en", language: "en", heading: "Technologies" },
    { path: "/pt", language: "pt", heading: "Tecnologias" },
    { path: "/en/license", language: "en", heading: "Sharadox Verifiable Source License" },
    { path: "/en/privacy", language: "en", heading: "Privacy Policy" },
    { path: "/pt/privacy", language: "pt", heading: "Política de Privacidade" },
    { path: "/en/portfolio", language: "en", heading: "Work that speaks for itself." },
    { path: "/pt/account", language: "pt", heading: "Conta" },
    { path: "/en/documentation", language: "en", heading: "Documentation" },
    { path: "/en/documentation/design", language: "en", heading: "Design" },
    { path: "/pt/documentation/icon-web-library", language: "pt", heading: "@sharadox/icon-web-library" },
  ],
  routes: [
    "/llms.txt",
    "/documentation.md",
    "/documentation/design/component/button.md",
    "/documentation/icon-web-library/icon.md",
    "/.well-known/security.txt",
    // Every app icon: the brand's generated files (the root ones copied into src/app, the others into public/source).
    "/icon.svg",
    "/favicon.ico",
    "/apple-icon.png",
    "/source/icon/rounded/black/brand/add/background/square/black/background/192x192.png",
    "/source/icon/rounded/black/brand/add/background/square/black/background/512x512.png",
    "/source/icon/rounded/black/brand/add/background/square/black/background/index.png",
  ],
});

// Every page's own card (its segment's opengraph-image), on the site's own address, its alt text the page's title in
// English (Next.js takes one per file): the company's name on the home page, the portfolio's for its projects.
/** The design system's pages with a segment of their own (its foundations and guide): their card's alt is their title. */
const isOwnSegment = (path: string) =>
  [DESIGN.guide, ...Object.values(DESIGN.foundation)].some((page) => page.path === path);

/** The documentation's module pages, drawn on request with their cards: one of each kind is checked, in each language. */
const ON_REQUEST =
  /^\/(en|pt)\/documentation\/(design\/(?!component\/|guide$|color$|font$|icon$|brand$)[^/]+|(?!design\/)[^/]+\/.+)$/;

describeShareCards({
  origin: ORIGIN,
  pages: (paths) => {
    const sampled = new Set<string>();
    return paths.filter((path) => {
      if (!ON_REQUEST.test(path)) return true;
      // Its language, its library and its depth: one page of each.
      const [, locale, , library] = path.split("/");
      const kind = `${locale} ${library} ${path.split("/").length}`;
      if (sampled.has(kind)) return false;
      sampled.add(kind);
      return true;
    });
  },
  // A dynamic segment's cards share one alt text (Next.js takes one per file): the portfolio's projects, the design
  // system's pieces and modules, and every library's pages.
  alt: (path) => {
    if (path.startsWith(`${PORTFOLIO.path}/`)) return translate(PORTFOLIO.pageTitle, "en");
    const page = sitePage("en", path);
    if (/^\/documentation\/design\/(component\/|[^/]+$)/.test(path) && !isOwnSegment(path)) return "Sharadox Design";
    if (/^\/documentation\/(?!design(\/|$))[^/]+/.test(path)) return "Sharadox Documentation";
    return page?.title ?? SITE.name;
  },
});

describeInstallability("/en");

/** Opens the header's Settings, where the color, the corners, the language and the cookie settings live. */
/** Opens the header's Legal dropdown (on a phone, in its menu), in Portuguese. */
async function openLegal(page: Page) {
  const menu = page.getByRole("button", { name: "Abrir o Menu" });
  if (await menu.isVisible()) await menu.click();
  await page.getByRole("banner").getByRole("button", { name: "Legal", exact: true }).click();
}

async function openSettings(page: Page) {
  // Scrolled down, the header hides: a little scroll up shows it again, as a visitor would.
  const header = page.getByRole("banner");
  if ((await header.getAttribute("data-hidden")) !== null) {
    // The wheel, as smooth scrolling hears it (a script's scroll can be taken back by it).
    await page.mouse.move(200, 400);
    await expect(async () => {
      await page.mouse.wheel(0, -60);
      await expect(header).not.toHaveAttribute("data-hidden", "", { timeout: 1000 });
    }).toPass({ timeout: 10_000 });
  }
  const button = page.getByRole("banner").getByRole("button", { name: /^(Settings|Definições)$/ });
  await button.click();
  return page.getByRole("dialog", { name: /^(Settings|Definições)$/ });
}

/** Picks a language in the header's Settings, the same on every screen. */
async function pickLanguage(page: Page, name: string) {
  const settings = await openSettings(page);
  await settings.getByRole("combobox", { name: /^(Language|Idioma)$/ }).click();
  await page.getByRole("option", { name }).click();
}

test("the language follows the browser until the visitor picks one, then is remembered", async ({ browser }) => {
  const context = await browser.newContext({ storageState: { cookies: [], origins: [] }, locale: "pt-PT" });
  const page = settledNavigation(await context.newPage(), PAGE_SETTLE);
  const settled = { timeout: 15_000 };
  await page.goto("/");
  await expect(page).toHaveURL(/\/pt$/, settled);
  await page.waitForLoadState("load");
  await page.getByRole("dialog", { name: "Cookies" }).getByRole("button").first().click();
  await pickLanguage(page, "English");
  await expect(page).toHaveURL(/\/en$/, settled);
  await page.goto("/");
  await expect(page).toHaveURL(/\/en$/, settled);
  await context.close();
});

test("the color starts on the system's, and the color and corners chosen are remembered", async ({ browser }) => {
  const context = await browser.newContext({ storageState: { cookies: [], origins: [] }, colorScheme: "dark" });
  const page = settledNavigation(await context.newPage(), PAGE_SETTLE);
  const html = page.locator("html");
  await page.goto("/en");
  await expect(html).toHaveAttribute("data-style-color", "black");
  await expect(html).toHaveAttribute("data-style-corner", "rounded");
  const settings = await openSettings(page);
  await settings.getByRole("radiogroup", { name: "Color" }).getByRole("radio", { name: "White" }).click();
  await settings.getByRole("radiogroup", { name: "Corners" }).getByRole("radio", { name: "Square" }).click();
  await expect(html).toHaveAttribute("data-style-color", "white");
  await expect(html).toHaveAttribute("data-style-corner", "square");
  await page.reload();
  await expect(html).toHaveAttribute("data-style-color", "white");
  await expect(html).toHaveAttribute("data-style-corner", "square");
  await context.close();
});

test("page titles carry the whole slogan, full stop included", async ({ page }) => {
  for (const [path, title] of [
    ["/en", "Sharadox · Technologies that simplify the world."],
    ["/pt", "Sharadox · Tecnologias que simplificam o mundo."],
  ] as const) {
    await page.goto(path);
    await expect(page).toHaveTitle(title);
  }
});

test("every redirect is temporary", async ({ request }) => {
  for (const path of ["/", "/license"]) {
    const response = await request.get(path, { maxRedirects: 0 });
    expect(response.status(), path).toBe(307);
  }
});

test("switching language happens in place: no reload, no replayed entrance", async ({ page }) => {
  await page.goto("/en");
  await page.evaluate(() => Object.assign(window, { samePage: true }));
  await page.mouse.wheel(0, 1200);
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(1000);
  await pickLanguage(page, "Português");
  await expect(page).toHaveURL(/\/pt$/);
  await expect(page.locator("html")).toHaveAttribute("data-soft-navigation", "");
  expect(await page.evaluate(() => (window as unknown as { samePage?: boolean }).samePage)).toBe(true);
  const heroLine = page.locator("#home h1 span span").first();
  await expect(heroLine).not.toHaveAttribute("style", /110%/);
  // Once the skipped entrances would have finished, the page animates normally again.
  await expect(page.locator("html")).not.toHaveAttribute("data-soft-navigation", "", { timeout: 8000 });
});

test("switching language keeps the reader on the same section", async ({ page }) => {
  // The header staying (Hide Header on Scroll off, as at first): showing it again would scroll the page.
  await page.addInitScript(() => localStorage.setItem("header-hide-on-scroll", "false"));
  await page.goto("/en");
  await page.locator("#process h2").scrollIntoViewIfNeeded();
  await page
    .locator("#process")
    .evaluate((section) => scrollTo({ top: section.getBoundingClientRect().top + scrollY - 80, behavior: "instant" }));
  await pickLanguage(page, "Português");
  await expect(page).toHaveURL(/\/pt$/);
  await expect(page.locator("#process h2")).toBeInViewport();
});

test("a chosen style stays when the language changes", async ({ page }) => {
  await page.goto("/en");
  const settings = await openSettings(page);
  await settings.getByRole("radiogroup", { name: "Color" }).getByRole("radio", { name: "White" }).click();
  await page.keyboard.press("Escape");
  await pickLanguage(page, "Português");
  await expect(page).toHaveURL(/\/pt$/);
  await expect(page.locator("html")).toHaveAttribute("data-style-color", "white");
});

test("addresses without a language get the remembered one, or the default", async ({ page, context }) => {
  await page.goto("/license");
  await expect(page).toHaveURL(/\/en\/license$/);
  await context.addCookies([{ name: "locale", value: "pt", url: new URL(page.url()).origin }]);
  await page.goto("/license");
  await expect(page).toHaveURL(/\/pt\/license$/);
});

test("missing pages answer 404 with the site's own page, in their language", async ({ page, request }) => {
  for (const [path, heading] of [
    ["/pt/nada-aqui", "Esta página está fora do mapa."],
    ["/report.pdf", "This page is off the map."],
  ] as const) {
    expect((await request.get(path)).status(), path).toBe(404);
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(heading);
    await expect(page.getByText(path, { exact: true })).toBeVisible();
  }
});

test("the header's Legal dropdown leads to the privacy policy", async ({ page }) => {
  await page.goto("/pt");
  await openLegal(page);
  await page.getByRole("link", { name: "Política de Privacidade" }).first().click();
  await expect(page).toHaveURL(/\/pt\/privacy$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Política de Privacidade");
});

test("the cookie panel only tells, once, and Cookie Settings shows the details, the layout's storage too", async ({
  browser,
}) => {
  const context = await browser.newContext({ storageState: { cookies: [], origins: [] } });
  const page = settledNavigation(await context.newPage(), PAGE_SETTLE);
  await page.goto("/en");
  const panel = page.getByRole("dialog", { name: "Cookies" });
  await expect(panel.getByRole("button", { name: "Deny" })).toHaveCount(0);
  await panel.getByRole("button", { name: "Got It" }).click();
  await expect(panel).toBeHidden();
  await page.reload();
  await expect(panel).toBeHidden();
  // The header's Settings open it (the one way: the footer has no second button for it).
  await expect(page.getByRole("contentinfo").getByRole("button", { name: "Cookie Settings" })).toHaveCount(0);
  await (await openSettings(page)).getByRole("button", { name: "Cookie Settings" }).click();
  await expect(panel.getByText(/Your language/)).toBeVisible();
  await expect(panel.getByText(/communications you read or deleted/)).toBeVisible();
  await context.close();
});

describeSocialImages({ locales: LOCALES.locales, images: SOCIAL_IMAGES });

test("links that leave the site open in a new tab", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/en");
  // Every link of the page leading off the site.
  const links = await page.locator("a[href^='http']").all();
  expect(links.length).toBeGreaterThan(0);
  for (const link of links) await expect(link).toHaveAttribute("target", "_blank");
});

describeConsumerNotices("/pt");
