# Changelog

What changed in each version of `@sharadox/sharadox-web-application`, newest first.

## 0.3.1

The documentation at /documentation (owner's decisions, 2027-01-01): its overview, the design system moved from /design to /documentation/design with no redirect (its guide, each piece's API, its other modules), a page per public library and per module (each with its share card), every page in Markdown at <page>.md, listed in llms.txt and the sitemap. Design in the navigation leads to /documentation/design.

## 0.3.0

The one layout (owner's design, 2026-12-30) on every page: the header (global navigation, Settings, communications, Sign In to the new coming-soon page /<locale>/sign-in), the Portfolio's and the legal pages' local navigation, On This Page, and the full-width footer; a page of its own for the Portfolio (/<locale>/portfolio); the content as wide as the screen leaves it. The hidden account switch (src/content/site-account) is gone: nothing links to the account site.

Its fourth round: the header waits for 16 pixels of travel before hiding or showing (no flicker while dragging the scrollbar), dropdowns point at their button, the phone's menu fills the screen under the header with full-width rows and Legal as a submenu, the menu button's bars swap to a cross, the communications count pops out at 0, sticky parts follow the header, the page's scrollbar keeps its room under the menu and dialogs, and everything floating is on the glassy surface.

Its fifth round: the phone's menu and drawers fade in and out where they stand; a dropdown and its pointer come and go as one, growing out of the pointer's tip; every floating box (dropdowns, the communications panel, dialogs, drawers) sits on whole device pixels, so its line is as sharp on every side; each column is its own box (its line, then 16 of padding), the framed sections running between the column lines, which meet the header's and the footer's; the footer is one 1280 box with its own 16 of padding, like the header's row, its sections 16 apart. The framed pages keep their room above the words (`--page-top-room`, `--hero-top-room`). sharadox-design-web-library pinned to 0.3.0-development.218 and sharadox-web-library to 0.68.0-development.388.

Its sixth round: the page's outer side lines show only while it doesn't touch the screen's edges (wider than 1280), the content has no side lines and each side column one on its content's side; an announcement bar over the header's row (one sample for review), closed with its X and remembered on the device; Communications' More is the same dropdown as the others; the side columns fold with a single chevron, hide with a cross and come back from three bars; a submenu goes back by an arrow before its name. sharadox-design-web-library pinned to 0.3.0-development.227 and sharadox-web-library to 0.68.0-development.392.

Its third round: the 24px logotype following the corner style with no flash, and the wrapper back (1280): the header's and footer's contents and the side columns with the content lined up inside it, the lines still edge to edge.

Its second round: the 32px logo, the header's sections 16 apart, dropdowns centered under their buttons, icon tips, Settings' icon choices and Hide Header on Scroll, Skip to Main Content, the brand-colored focus ring, side columns that snap open, folded or hidden as they are dragged and come back from the page's edge, and on phones fixed buttons below the header for both columns.

Its seventh round: the header's Account button (its tip "Account") leads to /<locale>/account, which replaces /<locale>/sign-in (gone, with no redirect); the footer holds only the logotype, the legally required details and the years; a first visit is Black and Rounded with Hide Header on Scroll off; the design system at /<locale>/design (Design in the global navigation), with Geist Serif and Geist Pixel loaded there (geist 1.10); every dropdown 16 from its button, padded 8, its items 8 apart; communications as full-width buttons; the phone's menu and side columns over the whole screen on the header's own surface (sharadox-web-library 0.69, sharadox-design-web-library 0.4.1).

## 0.2.6

The account is hidden for now (owner's decision, 2026-12-29): no Sign In, bell, Avatar or Account link on any page; ACCOUNT_SHOWN in src/content/site-account brings it back.

## 0.2.5

Takes back 0.2.4's passkey related origins (/.well-known/webauthn) and its configuration updates while the encryption design is reviewed (owner's decision, 2026-12-29): the site is 0.2.3's again.

## 0.2.4

Passkeys for micaelpires.com: /.well-known/webauthn lists the micaelpires.com sites of the same branch (WebAuthn Related Origin Requests); every /.well-known/ address keeps its path (next-js-configuration-web-library 0.3.3, internationalization-web-library 0.6.0).

## 0.2.3

Header logos by the owner's rule (2026-12-26): the plain owner logo, the same on phones, one link to the owner's home.

## 0.2.2

No database code in the browser: the home page loads 80 KiB less JavaScript (20 KiB gzipped).

## 0.2.1

The bar's icons are 14 px; signed in, the Avatar sits in the Sign In button's box.

## 0.2.0

The Sharadox Account in the bar on every page: Sign In (signed out), the bell and the Avatar (signed in), read in the browser from account.sharadox.com on the same branch; the footer's Account link; privacy policy and cookie panel cover accounts (sharadox-web-library 0.60).

## 0.1.6

Portfolio project pages carry the "[icon] Sharadox / Portfolio" lockup in the bar ("[icon] / Portfolio" below 1280px) and on their share cards; home, license and privacy keep the logotype (sharadox-web-library 0.59, sharadox-brand-web-library 0.4).

## 0.1.5

Every page's share card is the owner-approved "Atlas" card (sharadox-web-library 0.58): the globe with white arcs from Almancil, the slogan or the page's title and description, sharadox.com.

## 0.1.4

Every page has its own share card with its title in each language, the Next.js way: each page segment's `opengraph-image.tsx` (`src/utility/page-share-card`, metadata-web-library's `pageShareImage`), which Next.js names in `og:image` and `twitter:image`; the home segment keeps its `twitter-image.tsx`, so `/<locale>/opengraph-image` and `twitter-image` stay the home page's card.

## 0.1.3

sharadox-web-library 0.56.1: the bar shows only the Sharadox icon at the phone menu width; the logo in the Sharadox brand color; every page's addresses on the branch's own domain.

## 0.1.2

The new Sharadox logotype in the bar and the footer, on the share image and in the emails, and the rounded icon on the social images (sharadox-web-library 0.56.0).

## 0.1.1

App icons from the new brand: the rounded Sharadox icon in white on black (favicon, Apple icon, manifest icons, profile picture).

## 0.1.0

- Sharadox website: globe hero, services, process, contact, SEO
- Trigger first deploy
- Adopt the Sharadox engineering standard; fix page overflow on phones
- Pin Node 24.x so Vercel doesn't jump majors silently
- Freeze the test clock so visual tests are deterministic
- Preview branches, singular names, package-name imports, verifiable licence (#10)
