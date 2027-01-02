import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { documentationModuleParameters } from "@sharadox/sharadox-web-application/utility/documentation-parameter";
import { documentationModulePage } from "@sharadox/sharadox-web-application/utility/documentation-module-page";

vi.mock("next/navigation", () => ({ usePathname: () => "/en/documentation", useRouter: () => ({ push: vi.fn() }) }));

beforeEach(() => {
  vi.stubGlobal("matchMedia", () => ({ matches: true, addEventListener: () => {}, removeEventListener: () => {} }));
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const route = documentationModulePage("/documentation/[library]/[first]/[second]/[third]");
const params = Promise.resolve({
  locale: "en",
  library: "sharadox-web-library",
  first: "component",
  second: "about",
  third: "feed",
});

test("a depth's segment draws its modules, their metadata and the module's page, its parts joined into its name", async () => {
  expect(route.generateStaticParams()).toEqual(
    documentationModuleParameters("/documentation/[library]/[first]/[second]/[third]"),
  );
  const metadata = await route.generateMetadata({ params });
  expect(metadata.title).toMatchObject({ default: "@sharadox/sharadox-web-library/component/about/feed" });
  render(await route.Page({ params }));
  expect(
    screen.getByRole("heading", { level: 1, name: "@sharadox/sharadox-web-library/component/about/feed" }),
  ).toBeTruthy();
});
