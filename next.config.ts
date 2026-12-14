import { defineNextConfiguration } from "@sharadox/next-js-configuration-web-library/next-configuration";
import { shareCardRedirects } from "@sharadox/metadata-web-library/share-card";
import { LOCALES } from "@sharadox/sharadox-web-library/content/locale";
import { BRAND_ICON } from "./src/content/static-file";

export default defineNextConfiguration({
  root: new URL("./", import.meta.url),
  styleLibrary: "@sharadox/sharadox-web-library",
  locales: LOCALES,
  productionDomain: "sharadox.com",
  next: {
    // The portfolio's live parts load their photos from the client's own site.
    images: { remotePatterns: [{ protocol: "https", hostname: "luispiresdecor.com" }] },
    // A project's earlier address leads to its current one (temporarily, as every redirect here).
    async redirects() {
      return [
        // Every static file moved under /source/ (2026-12-13); its old address, which other sites may link to, leads
        // to the new one (temporarily, as every redirect here).
        ...[
          ["/icon-192.png", `${BRAND_ICON}/192x192.png`],
          ["/icon-512.png", `${BRAND_ICON}/512x512.png`],
          ["/icon-maskable-512.png", `${BRAND_ICON}/512x512.png`],
          ["/profile-picture.png", `${BRAND_ICON}/index.png`],
          ["/globe/land.bin", "/source/globe/land.bin"],
          ["/portfolio/:project/:file([a-z-]+\\.webp)", "/source/portfolio/:project/:file"],
        ].map(([source, destination]) => ({ source: source!, destination: destination!, permanent: false })),
        // Every page has its own share card (2026-12-14); the one card per language each page named before leads to
        // the home page's.
        ...shareCardRedirects({ locales: LOCALES }),
        {
          source: "/:locale/portfolio/luis-pires-decor",
          destination: "/:locale/portfolio/luis-pires-decor-website-and-rebranding",
          permanent: false,
        },
      ];
    },
  },
});
