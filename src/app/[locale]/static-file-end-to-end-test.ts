import { expect, test } from "@sharadox/sharadox-web-application/app/_settled-page";
import { BRAND_ICON } from "@sharadox/sharadox-web-application/content/static-file";

// Every static file is served from /source/ (owner's rule, 2026-12-13): the site's own, and the brand's at their
// generated path, copied from @sharadox/sharadox-brand-web-library by brand-asset-copy.
const FILES = {
  [`${BRAND_ICON}/192x192.png`]: "image/png",
  [`${BRAND_ICON}/512x512.png`]: "image/png",
  [`${BRAND_ICON}/index.png`]: "image/png",
  "/source/globe/land.bin": "application/octet-stream",
  "/source/portfolio/luis-pires-decor-website-and-rebranding/computer.webp": "image/webp",
  "/source/portfolio/luis-pires-decor-website-and-rebranding/phone.webp": "image/webp",
};

test("static files are served from /source/ as files, never sent to a language's page", async ({ request }) => {
  for (const [path, type] of Object.entries(FILES)) {
    const response = await request.get(path, { maxRedirects: 0 });
    expect(response.status(), path).toBe(200);
    expect(response.headers()["content-type"], path).toContain(type);
  }
  // A missing one is the site's 404, not a redirect to /en/source/….
  expect((await request.get("/source/icon/missing.png", { maxRedirects: 0 })).status()).toBe(404);
});

test("the files' old addresses, which other sites may link to, redirect temporarily to the new ones", async ({
  request,
}) => {
  for (const [path, destination] of [
    ["/icon-192.png", `${BRAND_ICON}/192x192.png`],
    ["/icon-512.png", `${BRAND_ICON}/512x512.png`],
    ["/icon-maskable-512.png", `${BRAND_ICON}/512x512.png`],
    ["/profile-picture.png", `${BRAND_ICON}/index.png`],
    ["/globe/land.bin", "/source/globe/land.bin"],
    [
      "/portfolio/luis-pires-decor-website-and-rebranding/computer.webp",
      "/source/portfolio/luis-pires-decor-website-and-rebranding/computer.webp",
    ],
  ]) {
    const response = await request.get(path!, { maxRedirects: 0 });
    expect(response.status(), path).toBe(307);
    expect(response.headers().location, path).toBe(destination);
  }
});

test("the manifest's icons are the brand's files", async ({ request }) => {
  const manifest = await (await request.get("/manifest.webmanifest")).json();
  expect(manifest.icons.map((icon: { src: string }) => icon.src)).toEqual([
    "/icon.svg",
    `${BRAND_ICON}/192x192.png`,
    `${BRAND_ICON}/512x512.png`,
    `${BRAND_ICON}/512x512.png`,
  ]);
});
