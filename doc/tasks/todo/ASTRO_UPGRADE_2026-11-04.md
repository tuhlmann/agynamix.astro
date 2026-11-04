# Astro upgrade follow-up — 2026-11-04

## Status and authorization

- Analysis and staged upgrade plan accepted by the user on 2026-11-04.
- The user explicitly permits updating or replacing plugins, including the Tailwind integration, when that provides a better solution.
- The user authorized Phase 1 implementation, checks, and tracker updates on 2026-11-04. Phase 1 is implemented and validated, awaiting acceptance. Phase 2 has not started.
- No commit, push, publication, or deployment is authorized by this tracker.

## Objective

Upgrade this static AGYNAMIX website from Astro 5.16.3 to the latest stable Astro release, preserving existing routes, content, appearance, and interactive behavior. The verified target on 2026-11-04 is Astro 7.4.5. Recheck the stable npm dist-tag before implementation; record any changed target and reassess its migration requirements.

## Initial repository context (before Phase 1)

- Initial checkout: branch `add-404-page`, clean before this document was added. Reinspect branch and worktree in each later session.
- `package.json` declares `astro: ^5.16.3`; `package-lock.json` and the installed package resolve to 5.16.3. npm is the existing package manager.
- Official integrations: `@astrojs/solid-js` 5.1.3 and `@astrojs/sitemap` 3.6.0 in the lockfile.
- Tailwind 4.1.14 uses `@tailwindcss/vite` 4.1.14 through `astro.config.mjs`. That locked plugin declares Vite compatibility through version 7; Astro 7 uses Vite 8. The package range is not an intentional permanent pin.
- `src/styles/global.css` imports Tailwind and enables its typography and forms plugins. Preserve those capabilities and existing utility classes.
- `@jop-software/astro-cookieconsent` 3.0.1 is configured in `astro.config.mjs`; `src/components/CookieConsentInit.astro` handles page language initialization. Compatibility needs runtime validation, beyond package peer declarations.
- `src/content/config.ts` declares a legacy loaderless `legal` collection and imports `z` from `astro:content`. Legal content lives in `src/content/legal/`; EN/DE legal pages already use `getEntry()` and `render()`.
- Blog entries are Markdown pages under `src/pages/blog/`, discovered with `import.meta.glob`. German blog routes reuse this content. A legal collection migration does not require moving the blog into collections.
- `src/components/Markdown.astro` uses `marked`. The installed `@astrojs/markdown-component` is a separate legacy dependency; no source import was found during analysis. Verify before removing it rather than treating it as the active Markdown renderer.
- `astro.config.mjs` sets Prism highlighting and legacy Markdown options (`drafts`, `html`). Review their supported behavior when changing the Markdown pipeline.
- Local toolchain observed: Node 24.22.2 and npm 11.19.1. Astro 7.4.5 package metadata requires Node `>=22.23.4`; the local version satisfies this.
- `Dockerfile` builds with floating `node:lts`, installs with `npm install`, then serves static output using Nginx. No SSR adapter is configured.
- The package scripts provide dev/build/preview but no test or type-check gate. Do not report `astro build` as a type check.
- `.github/workflows/build_and_deploy.yml` currently builds, pushes, and deploys on `master` / `automated_deployment` pushes or manual dispatch. Do not trigger it for local validation. README deployment instructions differ from the workflow; use actual workflow behavior when assessing deployment.

## Accepted decisions

1. Validate the migration in stages: Astro 5 baseline, Astro 6 checkpoint, then Astro 7. Do not skip the intermediate compatibility evidence.
2. Upgrade Astro and compatible official integrations together. Limit other dependency changes to migration needs; avoid an unrelated dependency refresh.
3. Prefer an updated official Tailwind Vite plugin if it supports the target Vite version and preserves output. Replacement is authorized if compatibility, maintenance, or simplicity supports it. Record the evidence and chosen integration; do not bypass incompatible peer requirements with force flags.
4. Migrate the legal collection to the Content Layer API, using `src/content.config.ts`, an explicit glob loader, and `astro/zod`. Preserve legal entry IDs and existing URLs. Avoid temporary legacy flags as the final solution.
5. Preserve existing HTML whitespace behavior initially with `compressHTML: true` for Astro 7. Review Markdown rendering and syntax highlighting explicitly; use the supported unified processor if needed to preserve behavior rather than silently accepting regressions.
6. Make Node support explicit and pin a supported Docker Node major, with Node 24 as the initial choice because it matches local development. Prefer `npm ci` for reproducible container installs once the lockfile is validated.
7. Keep the static build and Nginx serving model. No database migration, reset, or backfill is involved. The content configuration migration operates on existing Markdown files; no content rewrite is planned.
8. Fix migration-caused regressions within scope. Record unrelated baseline problems separately. Distinguish passed, failed, deferred, and unperformed validation.

## Phase 1 — Astro 6 compatibility checkpoint (implemented and validated)

### Scope and sequence

- [x] Reinspect repository instructions, branch, worktree, package files, and available toolchain. Preserve any intervening user changes.
- [x] Recheck official migration guidance and stable Astro 6 / compatible integration versions. Record exact selected versions and Node requirements before installation.
- [x] Establish the Astro 5 baseline: run the existing production build; record warnings, failures, route inventory, sitemap coverage, and representative browser output. Keep generated artifacts out of tracked source.
- [x] Capture representative EN/DE pages for comparison: home, products, blog list/post, tag list/detail, imprint, privacy policy, and 404. Include an older post with code/raw HTML. Check navigation hydration, locale switching, cookie consent, and image rendering at desktop and mobile sizes.
- [x] Make toolchain requirements explicit in package metadata and the developer setup documentation. Pin the Docker build stage to Node 24 and use `npm ci`; verify the selected package versions support the available Node version.
- [x] Replace `src/content/config.ts` with `src/content.config.ts`. Define a glob loader over `src/content/legal/`, import `z` from `astro/zod`, and retain the `title` schema. Confirm `imprint` and `privacy-policy` still resolve via the existing consumers.
- [x] Upgrade Astro to the selected stable 6.x version and update SolidJS/sitemap to compatible releases. Regenerate the npm lockfile through npm.
- [x] Evaluate Tailwind compatibility for both this checkpoint and Astro 7. Keep the current integration if suitable; update it and Tailwind together when needed. Replace the integration only if evidence supports the simpler maintained path, recording the decision here. Preserve typography/forms plugins and existing CSS behavior.
- [x] Validate cookie-consent integration against Astro 6; make only necessary integration changes. Verify both languages and preference persistence.
- [x] Remove the unused legacy Markdown component dependency only after confirming there are no remaining consumers. Keep the local `marked` renderer unless a concrete incompatibility requires changing it.
- [x] Fix build/compiler/API regressions attributable to Astro 6. Avoid adopting Astro 7 defaults in this phase.

### Likely files

`package.json`, `package-lock.json`, `astro.config.mjs`, `src/content/config.ts` (removed), `src/content.config.ts` (added), `Dockerfile`, `README.md`, and this tracker. Change rendering components or CSS only when required by verified compatibility issues. Refresh the Astro version reference in `.github/copilot-instructions.md` when the checkpoint is complete.

### Validation and exit criteria

- [x] A clean `npm ci` succeeds without peer compatibility overrides.
- [x] `npm run build` passes on the selected Astro 6 checkpoint. Compare warnings with the baseline.
- [x] Legal content renders at all four existing EN/DE legal routes with unchanged entry IDs.
- [x] Compare generated route inventory, canonical/alternate links, and sitemap coverage against baseline, including exclusion of EN/DE 404 pages.
- [x] Browser comparison covers the representative pages and interactions above; explain any changed output. Check code highlighting and raw HTML in blog posts.
- [x] Verify direct 404 requests through the existing Nginx configuration, not only Astro preview, when the local container runtime is available.
- [x] Build the Docker image locally if Docker is available. If unavailable, explicitly mark container build and Nginx runtime checks unperformed.
- [x] Record exact dependency versions, plugin choice, changed files, checks, unresolved issues, and any deferred manual checks in this tracker.
- [x] Review the diff for unnecessary abstractions, legacy compatibility flags, or unrelated dependency churn. Report Phase 1 for acceptance before starting Phase 2.

### Open questions

None currently required. The user has authorized plugin choice changes. Use the existing static architecture and the simplest supported integration; ask only if new evidence requires a material product or architecture decision.

## Phase 1 results — 2026-11-04

### Final implementation and decisions

| Package | Before | Locked checkpoint |
| --- | --- | --- |
| `astro` | 5.16.3 | 6.4.8 |
| `@astrojs/solid-js` | 5.1.3 | 6.0.1 |
| `@astrojs/sitemap` | 3.6.0 | 3.7.4 |
| `solid-js` | 1.9.9 | 1.9.18 |
| `vite` (transitive) | 6.4.1 | 7.3.7 |
| `tailwindcss` / `@tailwindcss/vite` | 4.1.14 | 4.3.4 |

- Registry metadata confirmed Astro 6.4.8 and SolidJS integration 6.0.1 require Node `>=22.12.0`. The project standard is now Node 24 (`engines`, `.nvmrc`, README, and Docker). npm remains `>=9.6.5`; checks used Node 24.22.2 / npm 11.19.1.
- Migrated only the legal collection to `src/content.config.ts`, with an explicit Markdown glob loader and `astro/zod`. Existing files, title schema, entry IDs (`imprint`, `privacy-policy`), consumers, and routes are preserved. No legacy compatibility flags, content rewrites, schema/database migration, or backfill.
- Retained the official Tailwind Vite integration and upgraded it with Tailwind to 4.3.4. Its peer range includes Vite 7 and 8, so a replacement plugin is unnecessary. The initial 4.1.14 checkpoint worked, but its oxide dependency brought in vulnerable `tar@7.5.1`; the scoped update removes `tar`. Forms 0.5.10 and typography 0.5.16 remain unchanged. Phase 2 still needs to verify compatibility with its actual selected dependency versions.
- Cookie integration 3.0.1 and its configuration are unchanged and passed runtime checks. The local `marked` component remains; removed the unused `@astrojs/markdown-component` dependency after source-import verification.
- Docker now uses `node:24` and `npm ci`. Added `.dockerignore` to prevent host `node_modules`, `.astro`, `dist`, and Git metadata from overwriting Linux dependencies during `COPY . .`.
- Initial npm resolution failed while replacing the old SolidJS/Vite tree. Resolved the affected framework entries in an isolated temporary copy of the original lockfile, temporarily requested Vite 7 explicitly, then removed that direct request. The final repository has no direct Vite dependency, no overrides, and no force/legacy-peer-deps flags; clean `npm ci` and `npm ls --all` pass. Unrelated direct dependency versions were preserved.
- Updated `package.json`, `package-lock.json`, `Dockerfile`, `.dockerignore`, `.nvmrc`, `README.md`, `.github/copilot-instructions.md`, the collection configuration, and this tracker. No Astro 7 settings or Markdown pipeline changes were introduced.

### Passed checks

- **Baseline:** Astro 5 production build passed with 370 pages. One Vite warning concerned unused imports in Astro's own remote image helpers.
- **Final clean installation:** `npm ci --no-audit --no-fund` passed, followed by `npm ls --all` with no invalid dependency tree. npm 11 emitted install-script policy notices for esbuild, sharp, and macOS fsevents; no global policy changes were made. Both native-platform and container builds still passed.
- **Production:** `npm run build` passed on Astro 6.4.8 / Tailwind 4.3.4, generating 370 pages; no build warnings. This is a production build check, not a TypeScript checking gate.
- **Output comparison across all 370 HTML files:** identical route inventory, canonical/alternate metadata, anchor destinations, heading IDs, code-block counts, and Prism token counts. Both sitemap files have identical locations: one sitemap index location and 368 page locations. EN/DE error routes remain excluded.
- **Legal pages:** all four existing EN/DE imprint/privacy routes returned 200 with content in both production Nginx and Astro development mode.
- **Browser:** 18 representative desktop viewport screenshots and accessibility snapshots matched the saved Astro 5 baseline byte-for-byte. Coverage: EN/DE home, products, blog list, old Java blog post, tag list/detail, legal pages, and 404 pages. Six mobile views at 390×844 also matched: EN/DE home/products, the old Java post, and DE privacy policy. These are viewport comparisons, not exhaustive full-page pixel equality.
- **Interactions:** mobile SolidJS menu opens and navigates to products; locale toggle preserves the products route; English and German cookie preferences open with the necessary category checked/disabled. Saving/rejecting preferences persists across reload without showing the consent prompt again. No browser warning/error logs were observed on the tested production views.
- **Markdown/images:** a highlighted Kotlin article retained all seven code blocks and 225 Prism tokens in the browser; old raw-HTML/code content remained rendered. Product dashboard and other product images loaded successfully. Full-page product screenshots were visually inspected; they are not byte-identical (generated image output differs), with no layout regression observed.
- **Container:** final `docker build -t agynamix-astro6-phase1 .` passed using clean Linux dependencies and the production build. `nginx -t` passed. All 368 non-error HTML routes returned 200. Eight direct/missing-route cases returned 404 with the expected document language: `/404`, `/404/`, `/404.html`, `/de/404`, `/de/404/`, `/de/404/index.html`, and missing paths under both locales.
- **Diff/simplicity:** `git diff --check` passed. No additional abstractions or test framework were needed; validation scripts and baseline artifacts were kept under `/tmp/agynamix-astro-phase1/`, outside tracked source. Temporary development server and validation containers were stopped after checks.

### Explained output differences

- The Markdown processor's updated smart-quote behavior changes `”true”` to `“true”` in the 2006-03-08 Asterisk/Open-Xchange article, in both locale outputs. No source text changed; no links or heading IDs changed.
- Astro 6 regenerates product WebP assets and omits the redundant `fetchpriority="auto"` attribute. Image dimensions, alt text, and requested responsive widths remain unchanged. CSS bundle names/grouping also change with the upgraded build toolchain.

### Remaining findings and limits

- **Audit is not clean:** baseline `npm audit --package-lock-only --json` reported 34 findings (3 low / 7 moderate / 21 high / 3 critical); final checkpoint reports 15 (2 low / 5 moderate / 7 high / 1 critical). Audit exits nonzero as expected. Tailwind's vulnerable `tar` dependency was removed. The remaining critical package is Astro; npm proposes Astro 7.4.5 as the framework remediation. Do not treat this intermediate checkpoint as the completed security upgrade.
- Remaining audited packages: `@eslint/plugin-kit`, `@humanfs/node`, `@tailwindcss/typography`, `ajv`, `astro`, `brace-expansion`, `esbuild`, `flatted`, `js-yaml`, `minimatch`, `picomatch`, `postcss-selector-parser`, `rollup`, `sharp`, and `showdown`. The newly listed low-severity esbuild finding concerns its Windows development server; this checkpoint resolves esbuild 0.27.7. Other remaining package findings were also present in the baseline. Reassess these with the Phase 2 dependency graph rather than applying an unrelated broad audit fix now.
- No lint/type-check/test script exists in this repository; no separate lint gate, type-check gate, or cross-browser suite was run. Browser checks used the in-app browser, one desktop viewport, and one mobile viewport. External checkout, external links, and production deployment were not exercised.
- No commit, push, or deployment occurred. Phase 1 is ready for acceptance; stop here before Phase 2.

## Phase 2 — Latest stable Astro 7

- [ ] Reconfirm stable target (7.4.5 at analysis time) and any newer release requirements. Reassess the remaining Phase 1 audit findings on the selected dependency graph, including Astro, sharp, esbuild, and build/lint dependencies.
- [ ] Upgrade Astro and compatible official integrations from the accepted Astro 6 checkpoint.
- [ ] Resolve Vite 8 plugin compatibility, including Tailwind, using the accepted plugin decision policy.
- [ ] Set `compressHTML: true` initially to preserve whitespace behavior.
- [ ] Select and configure the supported Markdown pipeline; preserve highlighting, raw HTML, heading links, and blog output. Review obsolete Markdown configuration options.
- [ ] Address stricter compiler requirements and inspect template nesting, spacing, styles, image behavior, and SolidJS hydration.
- [ ] Repeat the production, route/sitemap, browser, and local Docker/Nginx validation appropriate to these changes.
- [ ] Update repository documentation and this tracker; report Phase 2 for acceptance.

## Phase 3 — Final qualification and handoff

- [ ] Confirm reproducible clean installation/build on the final locked dependencies.
- [ ] Complete outstanding EN/DE, mobile/desktop, cookie-consent, blog, image, canonical/sitemap, and Nginx 404 checks.
- [ ] Review final scope and simplicity; record remaining limitations and passed versus unperformed checks.
- [ ] Obtain acceptance of the final migration. Commit, push, and deployment remain separate actions requiring user instruction.

## Sources

- [Astro npm latest metadata](https://registry.npmjs.org/astro/latest) — stable target and exact engine requirements; recheck when implementation begins.
- [Astro 7.4.5 release](https://github.com/withastro/astro/releases/tag/astro%407.4.5)
- [Astro 6 migration guide](https://docs.astro.build/en/guides/upgrade-to/v6/)
- [Astro 7 migration guide](https://docs.astro.build/en/guides/upgrade-to/v7/)

## Session log

- 2026-11-04: Completed read-only upgrade analysis. User accepted the staged plan and authorized plugin updates/replacement. Created this tracker and detailed Phase 1. No implementation or validation commands that install dependencies or build the site have run in this planning session.

- 2026-11-04: User authorized Phase 1 implementation. Completed the Astro 6.4.8 checkpoint, Content Layer migration, compatible integrations, Tailwind 4.3.4 update, reproducible Node 24 Docker build, output/browser/Nginx/dev checks, and baseline-versus-checkpoint audit. Results and limitations are recorded above. Stopped before Phase 2.
- 2026-11-04: Moved this tracker from `docs/tasks/todo/` to the existing `doc/tasks/todo/` tree at the user's request and removed `docs/`. Reviewed all Phase 1 changes against HEAD `4e08c4cf69ae61f6d0b421e84673d2a2180a1ae6`, including new files, with separate Standards and Spec reviews. Both reported zero actionable findings; no new bugs, unnecessary duplication, or out-of-scope Phase 2 implementation found. Known audit findings and validation limits remain as recorded above. Only documentation changed during this review; production/browser checks were not repeated. `npm ls --all` and `git diff --check` passed during review.
