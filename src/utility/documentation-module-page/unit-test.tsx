import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { documentationModuleParameters } from "@sharadox/sharadox-web-application/utility/documentation-parameter";
import { documentationModulePage } from "@sharadox/sharadox-web-application/utility/documentation-module-page";

vi.mock("next/navigation", () => ({
  usePathname: () => "/en/documentation",
  useRouter: () => ({ push: vi.fn() }),
  notFound: () => {
    throw new Error("NEXT_HTTP_ERROR_FALLBACK;404");
  },
}));

beforeEach(() => {
  vi.stubGlobal("matchMedia", () => ({ matches: true, addEventListener: () => {}, removeEventListener: () => {} }));
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const route = documentationModulePage();
const params = Promise.resolve({
  locale: "en",
  library: "sharadox-web-library",
  first: "component",
  second: "about",
  third: "feed",
});

test("a depth's segment draws a module's page, their metadata and the module's page, its parts joined into its name", async () => {
  expect(documentationModuleParameters("/documentation/[library]/[first]/[second]/[third]")).toContainEqual({
    library: "sharadox-web-library",
    first: "component",
    second: "about",
    third: "feed",
  });
  const metadata = await route.generateMetadata({ params });
  expect(metadata.title).toMatchObject({ default: "@sharadox/sharadox-web-library/component/about/feed" });
  render(await route.Page({ params }));
  expect(
    screen.getByRole("heading", { level: 1, name: "@sharadox/sharadox-web-library/component/about/feed" }),
  ).toBeTruthy();
});

test("drawn on request: draws none at build, and an address that is no module is not found", async () => {
  expect(route.generateStaticParams()).toEqual([]);
  const missing = Promise.resolve({
    locale: "en",
    library: "sharadox-web-library",
    first: "component",
    second: "about",
    third: "missing",
  });
  await expect(route.Page({ params: missing })).rejects.toThrow(/NEXT_HTTP_ERROR_FALLBACK;404|NEXT_NOT_FOUND/);
  await expect(route.generateMetadata({ params: missing })).rejects.toThrow(
    /NEXT_HTTP_ERROR_FALLBACK;404|NEXT_NOT_FOUND/,
  );
  const language = Promise.resolve({ locale: "report.pdf", library: "icon-web-library", first: "icon" });
  await expect(documentationModulePage().Page({ params: language })).rejects.toThrow(/NEXT_HTTP_ERROR_FALLBACK;404/);
  const library = Promise.resolve({ locale: "en", library: "private-web-library", first: "icon" });
  await expect(documentationModulePage().Page({ params: library })).rejects.toThrow(
    /NEXT_HTTP_ERROR_FALLBACK;404|NEXT_NOT_FOUND/,
  );
});
