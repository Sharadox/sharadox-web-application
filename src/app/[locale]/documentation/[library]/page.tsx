import type { Metadata } from "next";
import { ApplicationBody } from "@sharadox/sharadox-design-web-library/application-body";
import { DocumentationLibraryPage } from "@sharadox/sharadox-web-library/component/documentation-library-page";
import { SiteOutline } from "@sharadox/sharadox-web-library/component/site-outline";
import { documentationLibraries, documentationLibraryPath } from "@sharadox/sharadox-web-library/content/documentation";
import type { Locale } from "@sharadox/sharadox-web-library/content/locale/type";
import { sitePage } from "@sharadox/sharadox-web-library/content/page";
import { siteMetadata } from "@sharadox/sharadox-web-library/utility/site-metadata";
import { notFound } from "next/navigation";
import { isDocumentationLibrary } from "@sharadox/sharadox-web-application/utility/documentation-parameter";

// Only the languages (and pages) built: the locale layout leaves it to each segment.
export const dynamicParams = false;

export const generateStaticParams = () => documentationLibraries().map((library) => ({ library }));

export async function generateMetadata({ params }: PageProps<"/[locale]/documentation/[library]">): Promise<Metadata> {
  const { locale, library } = (await params) as { locale: Locale; library: string };
  if (!isDocumentationLibrary(library, locale)) notFound();
  const path = documentationLibraryPath(library);
  const { title, description } = sitePage(locale, path)!;
  return siteMetadata({ locale, path, title: title!, description: description! });
}

/** A library's page: what it is, how to install it, its guide and its modules. */
export default async function Page({ params }: PageProps<"/[locale]/documentation/[library]">) {
  const { locale, library } = (await params) as { locale: Locale; library: string };
  if (!isDocumentationLibrary(library, locale)) notFound();
  return (
    <ApplicationBody end={<SiteOutline locale={locale} />}>
      <DocumentationLibraryPage locale={locale} repository={library} />
    </ApplicationBody>
  );
}
