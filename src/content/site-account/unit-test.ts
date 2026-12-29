import { expect, test } from "vitest";
import { ACCOUNT_SHOWN, siteAccount } from "@sharadox/sharadox-web-application/content/site-account";

const ACCOUNT = "https://account.sharadox.com";

test("hidden (owner's decision, 2026-12-29: only plain websites are public): no account in the bar or the footer", () => {
  expect(ACCOUNT_SHOWN).toBe(false);
  // No `account`, and an explicit `navigation` (Sharadox's own, unchanged): PageFrame then draws none of the account.
  expect(siteAccount("en", ACCOUNT)).toEqual({ navigation: {} });
});

test("shown again: the account site's Sign In, bell and Avatar, and Account Settings in the footer", () => {
  const { account } = siteAccount("pt", ACCOUNT, true) as { account: { href: string } };
  expect(account.href).toBe(`${ACCOUNT}/pt`);
  expect(siteAccount("pt", ACCOUNT, true)).not.toHaveProperty("navigation");
});
