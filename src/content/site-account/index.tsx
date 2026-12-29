import { remoteAccount } from "@sharadox/sharadox-web-library/component/remote-account-slot";
import type { PageFrameProperties } from "@sharadox/sharadox-web-library/component/page-frame/type";
import type { Locale } from "@sharadox/sharadox-web-library/content/locale/type";

/**
 * Whether sharadox.com shows the account: the bar's Sign In, bell and Avatar, and the footer's Account link. Off
 * (owner's decision, 2026-12-29): only the plain websites are public, while the accounts and applications stay behind
 * the Vercel team login. Set it to `true` to bring the account back on every page.
 */
export const ACCOUNT_SHOWN = false;

/**
 * The account's part of a page's `PageFrame`: shown, the account site at `address` (`remoteAccount`); hidden, none.
 * PageFrame draws the account by default, and none for a site that sets its own `navigation`, so hidden passes
 * Sharadox's own bar, unchanged (`{}`).
 *
 * @example
 * <PageFrame locale={locale} {...siteAccount(locale, branchAddress(SITE.accountUrl))}>…</PageFrame>
 */
export function siteAccount(
  locale: Locale,
  address: string,
  shown: boolean = ACCOUNT_SHOWN,
): Pick<PageFrameProperties, "account" | "navigation"> {
  return shown ? { account: remoteAccount(locale, address) } : { navigation: {} };
}
