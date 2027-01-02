import { LOCALES } from "@sharadox/sharadox-web-library/content/locale";
import { DESIGN_SOURCE } from "@sharadox/sharadox-web-library/content/design-source";
import { documentationLibraries } from "@sharadox/sharadox-web-library/content/documentation";
import { DOCUMENTATION_INDEX } from "@sharadox/sharadox-web-library/content/documentation-index";
import type { DocumentationRepository } from "@sharadox/sharadox-web-library/content/documentation-root";

/** The names of a library module's parts in its page's segments, one per folder: `component/about/feed` fills three. */
export const MODULE_PARTS = ["first", "second", "third", "fourth"] as const;

/**
 * The segments that draw a documentation module's page: the design system's, then a library's at each depth (Next.js
 * draws no share card under a catch-all segment, so each depth is a segment of its own; a test fails when a module
 * is deeper than the deepest).
 */
export const DOCUMENTATION_MODULE_ROUTES = [
  "/documentation/design/[module]",
  ...MODULE_PARTS.map(
    (_, index) =>
      `/documentation/[library]/${MODULE_PARTS.slice(0, index + 1)
        .map((part) => `[${part}]`)
        .join("/")}`,
  ),
] as const;

/** A segment that draws documentation module pages. */
export type DocumentationModuleRoute = (typeof DOCUMENTATION_MODULE_ROUTES)[number];

/**
 * The parameters of every module page a documentation segment draws at build time: the design system's modules not
 * shown live (those have their component page), and every other library's modules as deep as the segment
 * (`component/about/feed` as `{ first: "component", second: "about", third: "feed" }`).
 *
 * @example
 * export const generateStaticParams = () => documentationModuleParameters("/documentation/[library]/[first]");
 */
export function documentationModuleParameters(route: DocumentationModuleRoute | string): Record<string, string>[] {
  if (route === "/documentation/design/[module]") {
    return DOCUMENTATION_INDEX["sharadox-design-web-library"].modules
      .filter((module) => !(module in DESIGN_SOURCE))
      .map((module) => ({ module }));
  }
  const depth = route.split("/").length - 3;
  return documentationLibraries().flatMap((library) =>
    DOCUMENTATION_INDEX[library].modules
      .map((module) => module.split("/"))
      .filter((parts) => parts.length === depth)
      .map((parts) => ({ library, ...Object.fromEntries(parts.map((part, index) => [MODULE_PARTS[index]!, part])) })),
  );
}

/**
 * Whether a design system module has a page of its own at `/documentation/design/<module>`: documented, and not a
 * piece shown live (those have their component page), in a language the site has.
 *
 * @example
 * isDesignModule("accordion"); // true
 */
export function isDesignModule(module: string, locale = LOCALES.defaultLocale as string): boolean {
  return (
    LOCALES.isLocale(locale) &&
    documentationModuleParameters("/documentation/design/[module]").some((parameters) => parameters.module === module)
  );
}

/**
 * Whether an address's library has a section of its own at `/documentation/<library>`: a documented library other
 * than the design system (whose section, `/documentation/design`, is its own segment), in a language the site has.
 *
 * @example
 * isDocumentationLibrary("icon-web-library"); // true
 */
export function isDocumentationLibrary(
  library: string,
  locale = LOCALES.defaultLocale as string,
): library is DocumentationRepository {
  return LOCALES.isLocale(locale) && (documentationLibraries() as string[]).includes(library);
}
