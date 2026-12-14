import { expect, test } from "vitest";
import sitemap from "@sharadox/sharadox-web-application/app/sitemap";
import { generateStaticParams } from "@sharadox/sharadox-web-application/app/source/share-card/[locale]/[...path]/route";

test("every page in the sitemap has its own share card, drawn at build time", async () => {
  const cards = (await generateStaticParams()).map(({ locale, path }) =>
    [`/${locale}`, ...path.slice(0, -1)].join("/"),
  );
  expect(cards).toEqual(expect.arrayContaining(sitemap().map((entry) => new URL(entry.url).pathname)));
  expect(new Set(cards).size).toBe(cards.length);
});
