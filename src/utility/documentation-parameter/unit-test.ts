import { expect, test } from "vitest";
import { sitePages } from "@sharadox/sharadox-web-library/content/page";
import {
  DOCUMENTATION_MODULE_ROUTES,
  documentationModuleParameters,
  isDesignModule,
  isDocumentationLibrary,
} from "@sharadox/sharadox-web-application/utility/documentation-parameter";

test("the parameters of every module page a documentation segment draws, a segment per depth", () => {
  expect(documentationModuleParameters("/documentation/[library]/[first]")).toContainEqual({
    library: "icon-web-library",
    first: "icon",
  });
  expect(documentationModuleParameters("/documentation/[library]/[first]/[second]/[third]")).toContainEqual({
    library: "sharadox-web-library",
    first: "component",
    second: "about",
    third: "feed",
  });
  const design = documentationModuleParameters("/documentation/design/[module]");
  expect(design).toContainEqual({ module: "accordion" });
  // The design system's pieces shown live have their component page; its foundations and guide are pages of their own.
  expect(design).not.toContainEqual({ module: "button" });
  expect(design).not.toContainEqual({ module: "guide" });
});

test("every module page of sharadox.com's list is drawn by exactly one segment, however deep it is", () => {
  const drawn = DOCUMENTATION_MODULE_ROUTES.flatMap((route) =>
    documentationModuleParameters(route).map((parameters) =>
      route.replace(/\[([a-z]+)\]/g, (_, name: string) => parameters[name]!),
    ),
  ).sort();
  const listed = sitePages("en")
    .map((page) => page.path)
    .filter((path) => /^\/documentation\/[^/]+\/.+/.test(path))
    .filter((path) => !/^\/documentation\/design\/(component\/.+|guide|color|font|icon|brand)$/.test(path))
    .sort();
  expect(drawn).toEqual(listed);
});

test("a design module with a page of its own: not a piece shown live, not a foundation, and documented", () => {
  expect(isDesignModule("accordion")).toBe(true);
  expect(isDesignModule("button")).toBe(false);
  expect(isDesignModule("color")).toBe(false);
  expect(isDesignModule("missing")).toBe(false);
  expect(isDesignModule("accordion", "report.pdf")).toBe(false);
  expect(isDesignModule("accordion", "pt")).toBe(true);
});

test("a library with a section of its own: documented and public, never the design system (its section is static)", () => {
  expect(isDocumentationLibrary("icon-web-library")).toBe(true);
  expect(isDocumentationLibrary("design")).toBe(false);
  expect(isDocumentationLibrary("sharadox-design-web-library")).toBe(false);
  expect(isDocumentationLibrary("nothing")).toBe(false);
  expect(isDocumentationLibrary("icon-web-library", "report.pdf")).toBe(false);
});
