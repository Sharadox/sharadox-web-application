import type { PageSettleOptions } from "@sharadox/test-web-library/page-settle/type";

/**
 * What a page of this site does before a browser test reads or uses it (test-web-library's `settlePage`): the fonts
 * loaded, the header and main content hydrated by React (the default), and the announcement bar's entrance finished
 * (it is drawn only once the page runs and pushes the header down as it comes in). The Playwright configuration gives
 * it to every test's page (`pageSettle`); pages a test opens itself take it through `settledNavigation`. The `_` keeps
 * this folder out of the site's routes.
 *
 * @example
 * const page = settledNavigation(await context.newPage(), PAGE_SETTLE);
 */
export const PAGE_SETTLE: PageSettleOptions = { announcement: "[data-announcement-bar]" };
