import { expect, test } from "@playwright/test";
import type { Locator } from "@playwright/test";

// Every icon in the bar is 14 px, the size of its words (the buttons keep their size): the style switch's, and the
// Sign In button's while the account is shown (`ACCOUNT_SHOWN`; hidden for now), in both color styles.

const size = async (locator: Locator): Promise<[number, number]> => {
  const box = (await locator.boundingBox())!;
  return [Math.round(box.width), Math.round(box.height)];
};

for (const color of ["White", "Black"]) {
  test(`every icon in the bar is 14 px (${color})`, async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "desktop", "the switches are in the bar on wide screens");
    await page.goto("/en/privacy");
    const banner = page.getByRole("banner");
    await banner.getByRole("radiogroup").first().getByRole("radio", { name: color }).click();
    const signIn = banner.getByRole("link", { name: "Sign In" });
    if (await signIn.count()) expect(await size(signIn.locator("svg"))).toEqual([14, 14]);
    const icons = await banner.locator('[role="radiogroup"] svg').filter({ visible: true }).all();
    expect(icons.length).toBeGreaterThan(0);
    for (const icon of icons) expect(await size(icon)).toEqual([14, 14]);
  });
}
