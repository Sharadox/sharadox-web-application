import { expect, test } from "@sharadox/test-web-library/end-to-end-test";

test("the bar's Sign In button leads to the Sharadox Account and comes back to the page it was pressed on", async ({
  page,
}) => {
  await page.goto("/en/privacy");
  const signIn = page.getByRole("banner").getByRole("link", { name: "Sign In" });
  await expect(signIn).toBeVisible();
  const address = new URL((await signIn.getAttribute("href"))!);
  // Outside Vercel the account site is production's; on a preview, the same branch's.
  expect(address.origin).toBe("https://account.sharadox.com");
  expect(address.pathname).toBe("/en/authentication");
  expect(address.searchParams.get("return")).toContain("/en/privacy");
});

test("the footer leads to Account Settings, and the 404 page has the account too", async ({ page }) => {
  await page.goto("/pt");
  await expect(page.getByRole("contentinfo").getByRole("link", { name: "Conta", exact: true })).toHaveAttribute(
    "href",
    "https://account.sharadox.com/pt",
  );
  await page.goto("/en/nothing-here");
  await expect(page.getByRole("banner").getByRole("link", { name: "Sign In" })).toBeVisible();
});
