import { readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "vitest";
import { BRAND_ICON } from "@sharadox/sharadox-web-application/content/static-file";

test("the brand icon's files the site serves are the ones brand-asset-copy copies", () => {
  const { files } = JSON.parse(readFileSync(join(import.meta.dirname, "../../../brand-asset.json"), "utf8")) as {
    files: string[];
  };
  expect(files.map((file) => `/source/${file}`)).toEqual(
    ["192x192.png", "512x512.png", "index.png"].map((name) => `${BRAND_ICON}/${name}`),
  );
});
