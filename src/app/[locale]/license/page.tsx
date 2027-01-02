import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { Metadata } from "next";
import { License } from "@sharadox/sharadox-web-library/component/license";
import { LICENSE } from "@sharadox/sharadox-web-library/content/license";
import type { Locale } from "@sharadox/sharadox-web-library/content/locale/type";
import { sitePage } from "@sharadox/sharadox-web-library/content/page";
import { ApplicationBody } from "@sharadox/sharadox-design-web-library/application-body";
import { SiteOutline } from "@sharadox/sharadox-web-library/component/site-outline";
import { siteMetadata } from "@sharadox/sharadox-web-library/utility/site-metadata";

// Only the languages (and pages) built: the locale layout leaves it to each segment.
export const dynamicParams = false;

/** The binding Portuguese original, or its English translation, in source/license/ (LICENSE.md at the root links them). */
const READ = {
  pt: () => readFile(join(process.cwd(), "source/license/portuguese.md"), "utf8"),
  en: () => readFile(join(process.cwd(), "source/license/english.md"), "utf8"),
} as const satisfies Record<Locale, () => Promise<string>>;

export async function generateMetadata({ params }: PageProps<"/[locale]/license">): Promise<Metadata> {
  const locale = (await params).locale as Locale;
  const { title, description } = sitePage(locale, LICENSE.path)!;
  return siteMetadata({ locale, path: LICENSE.path, title: title!, description: description! });
}

export default async function LicensePage({ params }: PageProps<"/[locale]/license">) {
  const locale = (await params).locale as Locale;
  const markdown = await READ[locale]();
  return (
    <ApplicationBody end={<SiteOutline locale={locale} />}>
      <License locale={locale} markdown={markdown} />
    </ApplicationBody>
  );
}
