import { GeistMono } from "geist/font/mono";
import { GeistSans } from "geist/font/sans";
import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { translate } from "@sharadox/internationalization-web-library/translate";
import { pageMetadata } from "@sharadox/metadata-web-library/page-metadata";
import { LocaleTransitionStyle } from "@sharadox/internationalization-web-library/locale-transition-style";
import { StyleScript } from "@sharadox/style-web-library/style-script";
import { SmoothScroll } from "@sharadox/scroll-web-library/smooth-scroll";
import { StructuredData } from "@sharadox/sharadox-web-library/component/structured-data";
import { LOCALES } from "@sharadox/sharadox-web-library/content/locale";
import { SITE } from "@sharadox/sharadox-web-library/content/site";
import { SLOGAN } from "@sharadox/sharadox-web-library/content/slogan";
import { INTERFACE, SITE_STYLES } from "@sharadox/sharadox-web-library/content/interface";
import { InterfaceStyle } from "@sharadox/sharadox-design-web-library/interface-style";
import { SiteLayout } from "@sharadox/sharadox-web-library/component/site-layout";
import { separated } from "@sharadox/web-library/text/separated";
import "@sharadox/sharadox-web-application/style/global/index.scss";

// No `dynamicParams = false` here: it would bind every page under it, and the documentation's module pages are drawn
// on request. Every other page and card sets it itself, so a language the site doesn't have is not found.
export const generateStaticParams = () => LOCALES.staticParams();
export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#000000" },
  ],
  colorScheme: "dark light",
};

/**
 * The site's metadata, for this layout and for the home page beside it (which re-exports it); the home page's share
 * card (the slogan) is the opengraph-image beside it.
 */
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!LOCALES.isLocale(locale)) return {};
  return pageMetadata({
    name: SITE.name,
    url: SITE.url,
    locales: LOCALES,
    locale,
    title: separated(SITE.name, translate(SLOGAN, locale)),
    titleTemplate: separated("%s", SITE.name),
    description: translate(SITE.description, locale),
    keywords: SITE.keywords[locale],
  });
}

export default async function Layout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!LOCALES.isLocale(locale)) notFound();
  return (
    // The style script sets data-style-* on <html> before React loads, so the attributes differ on purpose.
    <html
      lang={LOCALES.languageTag(locale)}
      className={`${GeistSans.variable} ${GeistMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <StyleScript configuration={SITE_STYLES} />
        <InterfaceStyle configuration={INTERFACE} />
        <LocaleTransitionStyle />
      </head>
      <body id="top">
        <StructuredData locale={locale} />
        {/* Every page scrolls smoothly, and its section links (SectionLink) glide through it. */}
        <SmoothScroll />
        {/* The one layout (owner's design, 2026-12-30): header, page, footer; kept while the pages change. */}
        <SiteLayout locale={locale}>{children as ReactNode}</SiteLayout>
      </body>
    </html>
  );
}
