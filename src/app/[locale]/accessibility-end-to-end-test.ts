import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@sharadox/sharadox-web-application/app/_settled-page";

// What Lighthouse's accessibility audit checks (axe), on the site's own pages, in both styles. Two names are left out
// for now: landmark-unique (the legal pages' local navigation and the footer's legal links share the name "Legal"; Lighthouse
// doesn't check it) and the portfolio's project pages (they run the client libraries' components live).
for (const path of [
  "/en",
  "/pt",
  "/en/privacy",
  "/en/license",
  "/en/portfolio",
  "/en/account",
  "/en/design",
  "/en/design/font",
  "/en/design/component/communication-menu",
])
  for (const scheme of ["dark", "light"] as const)
    test(`${path} passes the accessibility checks in the ${scheme} style`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto(path);
      await page.waitForLoadState("networkidle");
      const { violations } = await new AxeBuilder({ page }).disableRules(["landmark-unique"]).analyze();
      expect(
        violations.map(({ id, nodes }) => `${id}: ${nodes.map((node) => node.target.join(" ")).join(", ")}`),
      ).toEqual([]);
    });
