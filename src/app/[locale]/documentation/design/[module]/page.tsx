import type { Metadata } from "next";
import { ApplicationBody } from "@sharadox/sharadox-design-web-library/application-body";
import { DocumentationModulePage } from "@sharadox/sharadox-web-library/component/documentation-module-page";
import { SiteOutline } from "@sharadox/sharadox-web-library/component/site-outline";
import { documentationModulePath } from "@sharadox/sharadox-web-library/content/documentation";
import type { Locale } from "@sharadox/sharadox-web-library/content/locale/type";
import { sitePage } from "@sharadox/sharadox-web-library/content/page";
import { siteMetadata } from "@sharadox/sharadox-web-library/utility/site-metadata";
import { documentationModuleParameters } from "@sharadox/sharadox-web-application/utility/documentation-parameter";

const REPOSITORY = "sharadox-design-web-library";

export const dynamicParams = false;
export const generateStaticParams = () => documentationModuleParameters("/documentation/design/[module]");

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/documentation/design/[module]">): Promise<Metadata> {
  const { locale, module } = (await params) as { locale: Locale; module: string };
  const path = documentationModulePath(REPOSITORY, module);
  const { title, description } = sitePage(locale, path)!;
  return siteMetadata({ locale, path, title: title!, description: description! });
}

/** A design system module's reference, written from its JSDoc (the pieces shown live have their component page). */
export default async function Page({ params }: PageProps<"/[locale]/documentation/design/[module]">) {
  const { locale, module } = (await params) as { locale: Locale; module: string };
  return (
    <ApplicationBody end={<SiteOutline locale={locale} />}>
      <DocumentationModulePage locale={locale} repository={REPOSITORY} module={module} />
    </ApplicationBody>
  );
}
