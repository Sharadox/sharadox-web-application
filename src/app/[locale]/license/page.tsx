import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { Metadata } from "next";
import { License } from "@sharadox/sharadox-web-library/component/license";
import { LICENSE } from "@sharadox/sharadox-web-library/content/license";
import type { Locale } from "@sharadox/sharadox-web-library/content/locale/type";
import { sitePage } from "@sharadox/sharadox-web-library/content/page";
import { siteAccount } from "@sharadox/sharadox-web-application/content/site-account";
import { branchAddress } from "@sharadox/metadata-web-library/branch-address";
import { SITE } from "@sharadox/sharadox-web-library/content/site";
import { PageFrame } from "@sharadox/sharadox-web-library/component/page-frame";
import { siteMetadata } from "@sharadox/sharadox-web-library/utility/site-metadata";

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
    <PageFrame locale={locale} {...siteAccount(locale, branchAddress(SITE.accountUrl))} path={LICENSE.path}>
      <License locale={locale} markdown={markdown} />
    </PageFrame>
  );
}
