import { definePlaywrightConfiguration } from "@sharadox/playwright-configuration-web-library/playwright-configuration";

// Tests visit as someone who already answered the cookie panel and turned Hide Header on Scroll on (off at first), so
// the header's hiding is checked everywhere; the consent suite and the tests of the defaults start from a fresh browser.
export default definePlaywrightConfiguration({
  localStorage: {
    consent: JSON.stringify({ version: 2, granted: { required: true }, date: "2026-11-10T00:00:00Z" }),
    "header-hide-on-scroll": "true",
  },
});
