import { readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { expect, test } from "vitest";
import sitemap from "@sharadox/sharadox-web-application/app/sitemap";

const APPLICATION = dirname(fileURLToPath(import.meta.url));

/** Every page each segment's opengraph-image.tsx draws a card for, its folder filled with its parameters. */
async function cardPages() {
  const files = readdirSync(APPLICATION, { recursive: true, encoding: "utf8" }).filter((file) =>
    file.endsWith("opengraph-image.tsx"),
  );
  const pages = await Promise.all(
    files.map(async (file) => {
      const segment: { generateStaticParams(): Promise<Record<string, string | string[]>[]> } = await import(
        join(APPLICATION, file)
      );
      // Route groups, "(settings)", are no part of the address.
      const folder = dirname(file).replace(/\/?\([^)]+\)/g, "");
      return (await segment.generateStaticParams()).map(
        // A catch-all, "[...module]", fills every part left.
        (parameters) =>
          `/${folder.replace(/\[(?:\.\.\.)?([^\]]+)\]/g, (_, name: string) => [parameters[name]!].flat().join("/"))}`,
      );
    }),
  );
  return pages.flat();
}

/** The documentation's module pages, whose pages and share cards are drawn on request (a deployment holds 15,000 files). */
const ON_REQUEST =
  /^\/(en|pt)\/documentation\/(design\/(?!component\/|guide$|color$|font$|icon$|brand$)[^/]+|(?!design\/)[^/]+\/.+)$/;

test("every page in the sitemap has its own share card: drawn at build time (Next.js's opengraph-image), or on request for the documentation's modules", async () => {
  const cards = await cardPages();
  const pages = sitemap().map((entry) => new URL(entry.url).pathname);
  expect(cards).toEqual(expect.arrayContaining(pages.filter((path) => !ON_REQUEST.test(path))));
  expect(cards.filter((path) => ON_REQUEST.test(path))).toEqual([]);
  expect(new Set(cards).size).toBe(cards.length);
  expect(pages.filter((path) => ON_REQUEST.test(path)).length).toBeGreaterThan(500);
});
