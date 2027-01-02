import { definePlaywrightConfiguration } from "@sharadox/playwright-configuration-web-library/playwright-configuration";
import { PAGE_SETTLE } from "@sharadox/sharadox-web-application/app/_page-settle-option";

// Tests visit as someone who already answered the cookie panel and turned Hide Header on Scroll on (off at first), so
// the header's hiding is checked everywhere; the consent suite and the tests of the defaults start from a fresh browser.
const configuration = definePlaywrightConfiguration({
  localStorage: {
    consent: JSON.stringify({ version: 2, granted: { required: true }, date: "2026-11-10T00:00:00Z" }),
    "header-hide-on-scroll": "true",
  },
});

// Every test's page settles after each goto and reload (test-web-library's `pageSettle`), so none reads or clicks a page
// still starting.
const settled = { ...configuration, use: { ...configuration.use, pageSettle: PAGE_SETTLE } };

export default settled;
