# sharadox-web-application: agent guide

Read the workspace guide first, [`../sharadox-tool/AGENTS.md`](https://github.com/Sharadox/sharadox-tool/blob/index/AGENTS.md): its rules are never broken, and its topic files in `../sharadox-tool/agent/topic/` (`site.md`, `domain.md`, `engineering-standard.md`, and `application.md` for anything people sign in to here) hold the details. This file holds only what is particular to this repository.

## What it is for

sharadox.com, Sharadox's own website: a thin Next.js site on `@sharadox/sharadox-web-library` (content, components, brand and actions live there).

## Layout

The standard layout (see `engineering-standard.md`), and:

- `public/source/`: every static file, served at `/source/…`: the site's own folders (`globe/`, `portfolio/`) are committed; the brand's files are copied from `@sharadox/sharadox-brand-web-library` at their generated path by `brand-asset-copy` on every install (`brand-asset.json`, git-ignored). Only the files the site uses: `"all": true` would store about 134 MB with every Vercel deployment and needs the owner's yes

## Commands

`pnpm install`, then `pnpm verify` runs every quick check (format, lint, type check, unit tests, build); `ship` runs it before pushing. Also:

- **Test:** `pnpm test:unit` (Vitest), `pnpm test:end-to-end` (Playwright browser and visual tests on the built application), `pnpm test:benchmark`.
- **Build:** `pnpm build` (waits for the type check: both write `.next`).
- **Run:** `PORT=<free port> pnpm development:start` (never 3211–3213, the CI runners').
- **Documentation:** `pnpm documentation:build` (TypeDoc).
- **Icons:** every icon is the brand's generated file (`icon/rounded/black/brand/add/background/square/black/background`): the manifest's 192 and 512 PNGs and the profile picture (`index.png`, the JSON-LD logo) from `/source/`, and the root `src/app/favicon.ico`, `apple-icon.png` and `icon.svg` committed as byte copies (a unit test compares them with the package). A new brand version: copy those three again.

## Particular to it

- Visual snapshots are updated only after looking at the difference (`sharadox site-verify <site> --update-snapshots`).

## Specialist

An agent opened here is this repository's specialist (the workspace guide's "Agents and worktrees"): it changes only this repository, ships with `ship`, `check` and `merge`, and reports back to the orchestrator.

## License

Sharadox Verifiable Source License (Licença de Código Verificável Sharadox), version 0.3.0 (`LICENSE.md`; see `license.md`).

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
