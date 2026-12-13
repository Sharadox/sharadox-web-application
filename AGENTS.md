# sharadox-web-application: agent guide

The guide for any agent (or person) working in this repository. It is vendor-neutral: an agent product that looks for another file name gets a one-line file pointing here.

## What it is for

sharadox.com, Sharadox's own website: a thin Next.js site on `@sharadox/sharadox-web-library` (content, components, brand and actions live there).

## Layout

- `source/license/`: the license texts, `portuguese.md` (binding) and `english.md` (translation)
- `.env.example`: the variable names the application reads (values never live in the repository)
- `.github/`: continuous integration and Dependabot, written by the tool's `workflow-sync` from `Sharadox/git-hub-action-library` (do not edit by hand)
- `.husky/`: the pre-commit hook (lint-staged)
- `.vscode/`: shared editor settings
- `LICENSE.md`: the license hub (the license, the copyright notice, which text binds, links to the texts)
- `README.md`: purpose, installation, configuration, the full API or setup, examples
- `SECURITY.md`: how to report a vulnerability
- `eslint.config.mjs`, `prettier.config.mjs`, `tsconfig*.json`, `typedoc.json`: the shared configurations
- `next.config.ts`: the Next.js configuration, from `@sharadox/next-js-configuration-web-library`
- `package.json`: scripts, dependencies (`@sharadox/*` by caret range once released) and, for packages, the published `files`
- `playwright.config.ts`: browser and visual tests, from `@sharadox/playwright-configuration-web-library`
- `public/source/`: every static file, served at `/source/…`: the site's own folders (`globe/`, `portfolio/`) are committed; the brand's files are copied from `@sharadox/sharadox-brand-web-library` at their generated path by `brand-asset-copy` on every install (`brand-asset.json`, git-ignored). Only the files the site uses: `"all": true` would store about 134 MB with every Vercel deployment and needs the owner's yes
- `src/`: the Next.js application (App Router, `src/app/`): thin route files that call the libraries
- `vercel.json`: how Vercel builds and serves it
- `vitest.config.ts`: unit tests, from `@sharadox/vitest-configuration-web-library` (100% coverage in libraries)
- `llms.txt`: this repository summarized for language models

## Commands

- **Install:** `pnpm install` (pnpm is pinned in `package.json`; Node is the current LTS). Private `@sharadox` packages need the read-only `NPM_INSTALL_TOKEN`: run it through the tool, `node ../sharadox-tool/source/command/entry/index.ts with-credentials pnpm install`.
- **Test:** `pnpm test:unit` (Vitest), `pnpm test:end-to-end` (Playwright browser and visual tests on the built application), `pnpm test:benchmark`.
- **Build:** `pnpm build` (waits for the type check: both write `.next`).
- **Lint:** `pnpm lint`, `pnpm type-check`, `pnpm format:check` (`pnpm format` fixes it).
- **Run:** `PORT=<free port> pnpm development:start` (never 3211–3213, the CI runners').
- **Documentation:** `pnpm documentation:build` (TypeDoc).
- **Icons:** every icon is the brand's generated file (`icon/rounded/black/brand/add/background/square/black/background`): the manifest's 192 and 512 PNGs and the profile picture (`index.png`, the JSON-LD logo) from `/source/`, and the root `src/app/favicon.ico`, `apple-icon.png` and `icon.svg` committed as byte copies (a unit test compares them with the package). A new brand version: copy those three again.
- **Every quick check at once:** `pnpm verify` (Turborepo, cached). The tool's `ship` runs it before anything is pushed.

The workspace's `sharadox` program (`node ../sharadox-tool/source/command/entry/index.ts <command>` from here) runs the branch flow: `fetch`, `ship`, `check`, `merge`, `bump`, `channel-use`, `site-verify`.

## Rules

Read the [workspace guide](https://github.com/Sharadox/sharadox-tool/blob/index/AGENTS.md) (`../sharadox-tool/AGENTS.md` in the workspace) first: its rules are never broken. The ones that matter most here:

- **Test first:** write the test, see it fail for the right reason, then write the code.
- **Branch flow:** work on `<feature>.development` (from `origin/development`, after `sharadox fetch sharadox-web-application`), then `sharadox ship`, `check`, `merge` into `development`. Never push to `index` or `development`; work reaches `index` (production) only when the owner asks.
- **Names:** American English, no abbreviations, kebab case with acronyms whole (`type-script`, `git-hub`); actions named by their verb, object then verb (`contact-send`, `worktree-create`), never a noun form (see Naming in the workspace guide); one thing per file; folders singular.
- **Secrets:** never printed, never committed; the tool's `with-credentials` gives a command the credentials it needs. Nothing that costs money without the owner's yes.
- **Redirects** are always temporary (307/302).
- Thin route files: the content, design and logic live in the site's library; generic needs come from the generic libraries.
- Every site has, without being asked: full metadata, share images, `llms.txt`, `security.txt`, an installable manifest and icons from one `src/app/icon.svg`, a privacy policy, consent for anything that needs it, the legal details Portuguese and EU law require, a phone menu tested at 320 px, styles and language that remember the visitor's choice, and © start–current year. The cookie menu and policy follow every change to cookies or storage.
- Work stops at its `<feature>.development.<domain>` preview for the owner's review unless the owner asked for production.
- Visual snapshots are updated only after looking at the difference (`sharadox site-verify <site> --update-snapshots`). Every link leaving the site opens in a new tab; every icon comes from `@sharadox/icon-web-library`.
- A local server runs on its own `PORT` (never 3211–3213, the CI runners').
- **License:** Sharadox Verifiable Source License (Licença de Código Verificável Sharadox), version 0.3.0. `LICENSE.md` is the only license file at the root; the texts are in `source/license/`. `package.json` says `"license": "SEE LICENSE IN LICENSE.md"`.

## Specialist agent

An agent opened in this repository is its **specialist**. It takes work from the **orchestrator**, the agent at the workspace root that follows the [workspace guide](https://github.com/Sharadox/sharadox-tool/blob/index/AGENTS.md), and:

1. plans the work here and sends the orchestrator, in one round, anything only the owner can answer;
2. may split the work among **doer** agents, each on its own `<feature>.development` branch (or its own worktree), test first;
3. reviews their work against this file and the workspace guide (tests and coverage, documentation, names, license) and ships it with the tool (`ship`, `check`, `merge`);
4. reports back to the orchestrator: what changed, the pull requests and their checks, the previews, and anything left for the owner.

It changes only this repository: work another repository needs goes back to the orchestrator.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
