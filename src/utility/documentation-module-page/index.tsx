import type { Metadata } from "next";
import { ApplicationBody } from "@sharadox/sharadox-design-web-library/application-body";
import { DocumentationModulePage } from "@sharadox/sharadox-web-library/component/documentation-module-page";
import { SiteOutline } from "@sharadox/sharadox-web-library/component/site-outline";
import { documentationModulePath } from "@sharadox/sharadox-web-library/content/documentation";
import type { DocumentationRepository } from "@sharadox/sharadox-web-library/content/documentation-root";
import type { Locale } from "@sharadox/sharadox-web-library/content/locale/type";
import { sitePage } from "@sharadox/sharadox-web-library/content/page";
import { siteMetadata } from "@sharadox/sharadox-web-library/utility/site-metadata";
import {
  MODULE_PARTS,
  documentationModuleParameters,
  type DocumentationModuleRoute,
} from "@sharadox/sharadox-web-application/utility/documentation-parameter";

type Parameters = { locale: Locale; library: DocumentationRepository } & Record<string, string>;

/** A page's library and module, from its segment's parameters. */
function moduleOf(parameters: Parameters): { library: DocumentationRepository; module: string } {
  return {
    library: parameters.library,
    module: MODULE_PARTS.map((part) => parameters[part])
      .filter(Boolean)
      .join("/"),
  };
}

/**
 * Everything a library module's page segment exports, at each depth (`/documentation/[library]/[first]`,
 * `…/[first]/[second]`…): the modules it draws, their metadata, and the page, the module's reference written from its
 * JSDoc beside On This Page. The segment keeps `dynamicParams = false` literal.
 *
 * @example
 * const route = documentationModulePage("/documentation/[library]/[first]");
 * export const dynamicParams = false;
 * export const { generateStaticParams, generateMetadata } = route;
 * export default route.Page;
 */
export function documentationModulePage(route: DocumentationModuleRoute) {
  return {
    generateStaticParams: () => documentationModuleParameters(route),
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
