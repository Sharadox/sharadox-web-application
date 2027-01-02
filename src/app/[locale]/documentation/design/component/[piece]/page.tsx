import type { Metadata } from "next";
import { ApplicationBody } from "@sharadox/sharadox-design-web-library/application-body";
import { DesignPiecePage } from "@sharadox/sharadox-web-library/component/design-piece-page";
import { SiteOutline } from "@sharadox/sharadox-web-library/component/site-outline";
import { DESIGN } from "@sharadox/sharadox-web-library/content/design";
import { DESIGN_SOURCE } from "@sharadox/sharadox-web-library/content/design-source";
import type { Locale } from "@sharadox/sharadox-web-library/content/locale/type";
import { sitePage } from "@sharadox/sharadox-web-library/content/page";
import { siteMetadata } from "@sharadox/sharadox-web-library/utility/site-metadata";

export const dynamicParams = false;
export const generateStaticParams = () => Object.keys(DESIGN_SOURCE).map((piece) => ({ piece }));

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/documentation/design/component/[piece]">): Promise<Metadata> {
  const { locale, piece } = (await params) as { locale: Locale; piece: string };
  const path = `${DESIGN.component.path}/${piece}`;
  const { title, description } = sitePage(locale, path)!;
  return siteMetadata({ locale, path, title: title!, description: description! });
}

/** A design system piece's page: it working, its code, what it is built from and where it is used. */
export default async function Piece({ params }: PageProps<"/[locale]/documentation/design/component/[piece]">) {
  const { locale, piece } = (await params) as { locale: Locale; piece: string };
  return (
    <ApplicationBody end={<SiteOutline locale={locale} />}>
      <DesignPiecePage locale={locale} piece={piece} />
    </ApplicationBody>
  );
}
