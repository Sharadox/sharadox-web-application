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

test("every page in the sitemap has its own share card, drawn at build time (Next.js's opengraph-image)", async () => {
  const cards = await cardPages();
  expect(cards).toEqual(expect.arrayContaining(sitemap().map((entry) => new URL(entry.url).pathname)));
  expect(new Set(cards).size).toBe(cards.length);
});
