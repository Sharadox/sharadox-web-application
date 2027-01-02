import type { Metadata } from "next";
import { ApplicationBody } from "@sharadox/sharadox-design-web-library/application-body";
import { DocumentationModulePage } from "@sharadox/sharadox-web-library/component/documentation-module-page";
import { SiteOutline } from "@sharadox/sharadox-web-library/component/site-outline";
import { documentationModulePath } from "@sharadox/sharadox-web-library/content/documentation";
import type { DocumentationRepository } from "@sharadox/sharadox-web-library/content/documentation-root";
import type { Locale } from "@sharadox/sharadox-web-library/content/locale/type";
import { sitePage } from "@sharadox/sharadox-web-library/content/page";
import { siteMetadata } from "@sharadox/sharadox-web-library/utility/site-metadata";
import { notFound } from "next/navigation";
import { DOCUMENTATION_INDEX } from "@sharadox/sharadox-web-library/content/documentation-index";
import {
  MODULE_PARTS,
  isDocumentationLibrary,
} from "@sharadox/sharadox-web-application/utility/documentation-parameter";

type Parameters = { locale: Locale; library: string } & Record<string, string>;

/** A page's library and module, from its segment's parameters; not found when the library documents no such module. */
function moduleOf(parameters: Parameters): { library: DocumentationRepository; module: string } {
  const name = MODULE_PARTS.map((part) => parameters[part])
    .filter(Boolean)
    .join("/");
  const { library } = parameters;
  if (!isDocumentationLibrary(library, parameters.locale) || !DOCUMENTATION_INDEX[library].modules.includes(name))
    notFound();
  return { library, module: name };
}

/**
 * Everything a library module's page segment exports, at each depth (`/documentation/[library]/[first]`,
 * `…/[first]/[second]`…, the same for each), drawn on request and kept until the next deployment (none at build): the metadata, and the page, the module's reference written from its
 * JSDoc beside On This Page. The segment keeps `dynamicParams = false` literal.
 *
 * @example
 * const route = documentationModulePage();
 * export const { generateStaticParams, generateMetadata } = route;
 * export default route.Page;
 */
export function documentationModulePage() {
  return {
    // None at build (sharadox.com's deployments hold at most 15,000 files): each is drawn on its first request, then
    // kept until the next deployment.
    generateStaticParams: (): Record<string, string>[] => [],
    async generateMetadata({ params }: { params: Promise<Record<string, string>> }): Promise<Metadata> {
      const parameters = (await params) as Parameters;
      const { library, module } = moduleOf(parameters);
      const path = documentationModulePath(library, module);
      const { title, description } = sitePage(parameters.locale, path)!;
      return siteMetadata({ locale: parameters.locale, path, title: title!, description: description! });
    },
    async Page({ params }: { params: Promise<Record<string, string>> }) {
      const parameters = (await params) as Parameters;
      const { library, module } = moduleOf(parameters);
      return (
        <ApplicationBody end={<SiteOutline locale={parameters.locale} />}>
          <DocumentationModulePage locale={parameters.locale} repository={library} module={module} />
        </ApplicationBody>
      );
    },
  };
}
