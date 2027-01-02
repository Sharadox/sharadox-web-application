import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { expect, test } from "vitest";

const APPLICATION = dirname(fileURLToPath(import.meta.url));
/** The documentation's module pages and cards, drawn on request, and the missing pages' catch-all (its 404 page). */
const ON_REQUEST = /^\[locale\]\/(documentation\/(\[library\]\/\[first\]|design\/\[module\])|\[\.\.\.missing\])/;

test("every page and card under [locale] answers only the languages (and pages) built, but the documentation's modules, drawn on request", () => {
  const files = readdirSync(join(APPLICATION, "[locale]"), { recursive: true, encoding: "utf8" })
    .map((file) => `[locale]/${file}`)
    .filter((file) => /\/(page|opengraph-image|twitter-image)\.tsx$/.test(file));
  for (const file of files) {
    const source = readFileSync(join(APPLICATION, file), "utf8");
    const expected = ON_REQUEST.test(file) && file.endsWith("page.tsx") ? "true" : "false";
    if (ON_REQUEST.test(file) && !file.endsWith("page.tsx"))
      expect(source, file).toContain("generateStaticParams = (): ");
    else expect(source, file).toContain(`export const dynamicParams = ${expected};`);
  }
  expect(readFileSync(join(APPLICATION, "[locale]/layout.tsx"), "utf8")).not.toContain("export const dynamicParams");
});
