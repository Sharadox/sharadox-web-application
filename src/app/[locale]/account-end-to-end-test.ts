import { expect, test } from "@sharadox/test-web-library/end-to-end-test";

// sharadox.com is a plain website for now (owner's decision, 2026-12-29: the accounts and applications stay behind the
// Vercel team login): no Sign In, no bell or Avatar, no Account link and no link to any application, on any page.
// `ACCOUNT_SHOWN` in src/content/site-account brings the account back.
for (const path of [
  "/en",
  "/pt",
  "/en/privacy",
  "/en/license",
  "/en/portfolio/luis-pires-decor-website-and-rebranding",
  "/en/nothing-here",
])
  test(`${path} has no account and no application link`, async ({ page }) => {
    await page.goto(path);
    await expect(page.getByRole("contentinfo")).toBeVisible();
    await expect(page.getByRole("link", { name: /^(Sign In|Iniciar Sessão|Account|Conta)$/ })).toHaveCount(0);
    const addresses = await page
      .locator("a[href]")
      .evaluateAll((links) => links.map((link) => link.getAttribute("href")!));
    expect(
      addresses.filter((href) =>
        /^https?:\/\/([a-z0-9-]+\.)*(account|application|calendar|credentials|design)\./.test(href),
      ),
    ).toEqual([]);
  });
