import { webManifest } from "@sharadox/metadata-web-library/manifest";
import { LOCALES } from "@sharadox/sharadox-web-library/content/locale";
import { SLOGAN } from "@sharadox/sharadox-web-library/content/slogan";

/**
 * Installable, online only. The icons (SVG, 192 and 512 PNG, maskable) are made from the master src/app/icon.svg, a
 * copy of the brand's rounded icon in white on its square black background (sharadox-brand
 * source/icon/rounded/black/brand/add/background/square/black/background/index.svg), by `pnpm application-icon:build`.
 */
export default function manifest() {
  return webManifest({
    name: "Sharadox",
    description: SLOGAN[LOCALES.defaultLocale],
    backgroundColor: "#000000",
    themeColor: "#000000",
  });
}
