# sharadox-web-application

The Sharadox website — https://sharadox.com · "Technologies that simplify the world."

Built on the Sharadox engineering standard (see `template-web-application`): TypeScript, Next.js App Router, Turborepo with the Vercel Remote Cache, Sass modules, ESLint, Prettier, Vitest, Playwright, Husky, TypeDoc. Names are never abbreviated.

## Structure

This application is thin: routes (`src/app`), global styles (`src/style/global`), configuration, the contact form's server action (`src/action/contact-send`) and its bot protection (`src/instrumentation-client.ts`). Everything the site is made of lives in [`@sharadox/sharadox-web-library`](https://github.com/Sharadox/sharadox-web-library); generic pieces come from [`@sharadox/web-library`](https://github.com/Sharadox/web-library) and email from [`@sharadox/email-web-library`](https://github.com/Sharadox/email-web-library).

- English/Portuguese at `/en` and `/pt`; the interactive WebGL globe's land dots are precomputed into `public/source/globe/land.bin` (globe-web-library's `globe-land-points`).
- Static files: every one is served under `/source/` (`public/source/`): the site's own (`globe/`, `portfolio/<project>/`) and the brand's, at their generated path, copied from `@sharadox/sharadox-brand-web-library` on every install by `brand-asset-copy` (`prepare`), as `brand-asset.json` lists them (git-ignored). Only the files the site uses are copied (owner's decision, 2026-12-13): `"all": true` would serve the whole set, about 134 MB stored with every Vercel deployment, and needs the owner's yes first. Only what browsers and crawlers look for at fixed addresses stays at the root: `/favicon.ico`, `/icon.svg`, `/apple-icon.png` (in `src/app`, byte copies of the brand's files, checked by `src/app/icon-unit-test.ts`), `/manifest.webmanifest`, `/robots.txt`, `/sitemap.xml`, `/llms.txt`, `/.well-known/security.txt` and the license texts. The files' old addresses (`/icon-192.png`, `/icon-512.png`, `/icon-maskable-512.png`, `/profile-picture.png`, `/globe/land.bin`, `/portfolio/<project>/<file>.webp`) redirect temporarily (307) to the new ones (`next.config.ts`).
- Contact form: Amazon SES (from communications@web.sharadox.com, the address of every automated email, the sending subdomain web.sharadox.com) → contact@sharadox.com, with Vercel BotID (free Basic check; `src/instrumentation-client.ts` protects the form's submissions to `/en` and `/pt`), honeypot, fill-time and rate-limit spam checks. Pages stay open to search engines and AI crawlers.
- Share cards: every page has its own, the Next.js way: its segment's `opengraph-image.tsx` (`pageShareCard(path)` from `src/utility/page-share-card`, metadata-web-library's `pageShareImage`), drawn at build time with sharadox-web-library's `renderShareImage` (the slogan on the home page, the page's title and description in each language on the others), and Next.js names it in `og:image` and `twitter:image` (`/<locale><path>/opengraph-image?<hash>`); the home segment keeps a `twitter-image.tsx` too. The pages, their titles and descriptions come from sharadox-web-library's `content/page` (`sitePages`), which the pages' metadata reads too; `src/app/share-image-unit-test.ts` checks every page in the sitemap has a card. Next.js takes one alt text per file: the page's English title (the portfolio's name for its projects).
- Search engines and AI: per-locale metadata, every page's own share card, JSON-LD, sitemap, robots, manifest and icons, `/llms.txt` (a plain summary for AI assistants) and `/.well-known/security.txt` (renewed for a year with every build).
- A cookie panel that only tells: the site keeps just what it needs (language, styles, the layout's widths and states, the communications read or deleted), so there is one button (Got It) and the details; Cookie Settings in the header's Settings and in the footer reopen it. The footer also links Portugal's complaints book and names the consumer dispute resolution center (CIMAAL).

## The layout

The one layout (owner's design, 2026-12-30): `src/app/[locale]/layout.tsx` draws sharadox-web-library's `SiteLayout`
(the header with the global navigation, Settings, communications and Account; the page, beside its area's local
navigation; the footer), kept while the pages change. Each page puts its content in an `ApplicationBody`, with
`SiteOutline` (On This Page) where it has sections: the home page (its sections), the privacy policy, the license and
each project's page. The Portfolio (`/<locale>/portfolio` and its projects), the legal pages (privacy, license) and the
design system (`/<locale>/design`) have a local navigation; the Account page and the 404 have neither. The footer holds
only what the header doesn't: the logotype, the legally required details and the years.

## The design system

`/<locale>/design` shows the whole design system the site runs on, live: an overview, the colors, the fonts (Geist
Sans, Mono, Serif and Pixel, the last two loaded only under `/design`, by `src/app/[locale]/design/layout.tsx`), the
icons, the brand, and a page for every piece (`/<locale>/design/component/<piece>`: it working, its code, its import,
what it is built from and where it is used, each linked), all drawn by sharadox-web-library's design components.

## The account

**Not on sharadox.com for now** (owner's decision, 2026-12-29): the header's Account button leads, signed out, to the
site's own `/<locale>/account`, which says the Sharadox Account is coming; nothing links to account.sharadox.com or
another subdomain, and the communications are the site's own, kept in the visitor's browser.

## Commands

`pnpm development:start` · `pnpm verify` (everything continuous integration runs, cached by Turborepo) · `pnpm exec playwright test --update-snapshots` (accept intended visual changes)

Visual regression tests freeze time with Playwright's clock, scroll through the page to trigger every reveal and mask the WebGL canvas.

## Branches and addresses

| Branch                  | Address                                    | Who can open it  |
| ----------------------- | ------------------------------------------ | ---------------- |
| `index`                 | https://sharadox.com                       | everyone         |
| `development`           | https://development.sharadox.com           | Vercel team only |
| `<feature>.development` | https://<feature>.development.sharadox.com | Vercel team only |

Work on `<feature>.development`, merge it into `development` (squash), check it there, then merge `development` into `index` (merge commit). The branch-domain workflow adds and removes each feature branch's address.

## Environment (Vercel)

`EMAIL_SERVER_AMAZON_SES_ROLE` and `EMAIL_SERVER_AMAZON_SES_REGION` (the project's Vercel OIDC role, no password) and `EMAIL_SENDER_ADDRESS` (`communications@web.sharadox.com`); production and preview. Turborepo remote cache: `TURBO_REMOTE_CACHE_SIGNATURE_KEY`.

## License

The source can be read and verified, but it is **not open source**: Licença de Código Verificável Sharadox (Sharadox Verifiable Source License), versão 0.3.0. See [LICENSE.md](LICENSE.md): the [Portuguese text](source/license/portuguese.md) is the binding one, the [English translation](source/license/english.md) is for convenience. The Sharadox name, brand and design are reserved.
