# Epsilon Audio Eurorack site rebuild

Reproduce the static site and its verification workflow at `origin/main` **77a51ae6fbb895a8d3a58c980a4553fd5669ab0e**. The baseline tree contains no earlier SPEC.md. Keep the Git history, including initial site a3858dc, draft safeguards 0414a2b, CI job naming b327ffe and the visual revision 77a51ae. Where prose has aged, match the shipped files and tests. All paths below are relative to that tree unless marked external.

## Scope and release authority

The visitor can read about the hardware line, jump to the approach, follow family links, switch themes and recover from a missing URL. Publish only the contents of `site/` at the root of `https://eurorack.epsilonrecords.com` (called O below). HTML, CSS and assets are sufficient for reading and navigation. The only browser script enhances the theme. No backend, account, API, database, analytics, signup, third-party script, cart or checkout exists.

**Zero implemented modules.** The entire module directory consists of `site/modules/_template.html`. The two signal figures are static SVG artwork. There is no circuit, BOM, firmware, audio engine, simulator, patching, device access or hardware test harness in the tree. No knob mappings, jack directions, voltages, pitch law, rail currents, timing, tolerances, calibration values or signal vectors can be inferred. Even the units in the table are placeholders. The reproducible inputs here are URLs, HTML fixtures, keyboard actions, media preferences and storage values.

Follow `AGENTS.md` (`CLAUDE.md` is its symlink). External provenance is private `epsilon-records/knowledge` at 9d8ebee0ad616c6107044c47e25668520acf24e3, `epsilon-audio/decisions/` 0007–0011, `shared/decisions/` 0098, 0113 and 0114, and `shared/design/{tokens.css,components.md}`.

- 0007 establishes the hardware line. 0011 supersedes 0010 and restores Epsilon naming. Keep former names out of public material. Follow the plugins site's design per 0008 with the accent from 0009 and current styling from 0113–0114. New tokens or components require upstream canon work first.
- Open designs first and possible PCB and panel sets or kits later are plans. Keep the first module unnamed on the site. No product claims, prices, sales or release dates. Use no other vendors' product names in site copy. Use standards only for compatibility, metric measurements, European dates and 24-hour time.
- The Oracle must confirm design faults fixed and a board built and measured before any module publication. Verified specs, accessible panel image, jack and control ranges, reviewed build and calibration instructions, licence and public source must come from outside this repo. A future release needs a coordinated change to draft links, metadata, sitemap, headers and tests. No such change belongs in parity work.
- Visitors have anonymous read access, including direct access to drafts. Indexing directives provide no confidentiality. Keep sensitive and unconfirmed material out of the publish tree. The Oracle controls merge, hosting, DNS and release. Workers do not deploy or change production settings.

## Documents and navigation

Serve three standalone UTF-8 HTML5 documents. Set `lang="en"`, `data-product="eurorack"`, viewport `width=device-width, initial-scale=1, viewport-fit=cover` and color-scheme meta `light dark`. Load `/favicon.svg`, then `/fonts.css`, `/tokens.css`, `/styles.css` in order and synchronous `/theme.js` in the head. All local resources use root-relative paths so nested errors work.

| Request in preview | Document and title | Indexing |
|---|---|---|
| `/` or `/index.html` | `site/index.html` · Epsilon Audio · Eurorack — open hardware designs | Canonical O/ |
| `/404.html` | `site/404.html` · Page not found · Epsilon Audio Eurorack | noindex, nofollow |
| `/modules/_template.html` | `site/modules/_template.html` · Draft module template · Epsilon Audio Eurorack | noindex, nofollow |
| `/missing-page` | Same body as 404.html, original URL retained | HTTP 404, unlike direct file requests which return 200 |

Set the last two documents' robots meta content exactly to `noindex, nofollow`, omit canonical links there. Use these descriptions in table order for the three files.

1. Open hardware designs for Eurorack from Epsilon Records. Open designs first, with PCB and panel sets or kits later. First module in development.
2. This page could not be found. Return to the Epsilon Audio Eurorack home page.
3. Unpublished module page structure. Specifications, documentation and source links are pending.

Mirror title and description in Open Graph. Use type `website`, site name “Epsilon Audio · Eurorack”, absolute og:url O plus the document path (home uses /), og:image O/img/og-eurorack.png, declared width 1200 and height 630, alt “Epsilon Audio. Open designs. Hands-on sound. Eurorack open hardware from Epsilon Records.” Use twitter:card `summary_large_image` and twitter:image:alt “Epsilon Audio Eurorack. Open designs. Hands-on sound.”

`site/robots.txt` allows / for * and points to O/sitemap.xml. `site/sitemap.xml` uses the sitemaps.org 0.9 urlset namespace and exactly one loc, O/ including trailing slash.

### Shared shell

First focusable link “Skip to content” targets `#main`, hidden offscreen until focused. Sticky header contains the E mark, “Epsilon Audio” with “Eurorack” linking home, then nav labelled “Epsilon sites”. Use “Audio plugins” → `https://plugins.epsilonrecords.com/` and “Epsilon Records” → `https://epsilonrecords.com/`. Use native links, hide decorative arrows and SVGs from assistive technology. Follow with one `main#main` and one h1. Footer shows “Epsilon Audio · Hardware”, nav labelled “Footer” with “Plugins” and “Records” to those same destinations and “Privacy” → `https://epsilonrecords.com/privacy/`, then an empty `div[data-theme-switch]`.

### Home in reading order

- Hero labelled by `intro-title`. Eyebrow “Epsilon Audio / Eurorack”. H1 “Open designs.” then a line break and highlighted “Hands-on sound.” Lead “Open hardware designs for Eurorack, from Epsilon Records. A new home for sound you can build yourself.” Link “Explore the approach” → `#approach` with down arrow.
- Beside it, a 480 × 320 viewBox figure with four crossing traces, two muted, four azurite nodes and a grid. Caption “Eurorack” / “Open hardware”. Preserve inline geometry from the baseline HTML.
- Full-width status “On the workbench” and “First module in development.”
- Section `#approach`, h2 `#approach-title` “From design to your rack.” Three articles in this order.

| Badge | h3 | Body |
|---|---|---|
| 01 / Open designs | Start with the circuit. | Open designs come first. Explore how the hardware works, build it, and make it your own. |
| 02 / Build it yourself | A path to the workbench. | PCB and panel sets or kits come later. For now, the first design is taking shape. |
| 03 / Epsilon Audio | One family. More ways to play. | Hardware joins our open-source audio plugins. Explore the plugins while we work on what comes next. |

Link “Explore the plugins” to the header's plugins destination.

### Error and draft

Error hero has minimum height 70vh, “404 / Not found”, h1 `#error-title` “No signal here.”, “This address is unpatched. Head back to the Eurorack home page.” and a button-styled “Return home” link to /. Figure uses 480 × 240, horizontal trace at y=120 interrupted between nodes x=176 and 304, caption “Eurorack” / “Connection not found”.

Draft starts with a warning “Draft template / Not a module announcement” and “Unpublished structure. All specifications and documentation await confirmation.” Preserve the following heading IDs and ordered data. Use ordinary Card and Table styling.

| ID | Heading | Contents |
|---|---|---|
| module-name | Module name — pending | Status: draft. Not available. Empty panel figure with caption requesting a confirmed image and descriptive alternative text |
| specifications | Specifications | Caption “Confirmed module specifications — pending”, scoped column headers Specification and Value, scoped rows Width (HP), Depth (mm), Power draw (mA per rail), each value Pending |
| connections | Jacks and controls | Pending function and range for each jack and control |
| build | Build guide | Pending reviewed instructions and parts list |
| calibration | Calibration | Pending verified procedure and equipment |
| source | Licence and source | Licence and repository link pending, no outbound source link |

## Theme contract and failure vectors

Implement `site/theme.js` against the root element. Read origin-local string key `theme` once before first paint. Do not write during initialization. On DOMContentLoaded append a `fieldset.theme-switch` to the first host, with visually hidden legend “Theme” and labelled native radios sharing name `theme` in the order below. Missing host ends setup without undoing root state.

| Stored string or input value | Checked label | Root data-theme | Computed color-scheme |
|---|---|---|---|
| absent, unreadable, invalid or `light` | Light | attribute absent | light even on a dark OS |
| `dark` | Dark | dark | dark even on a light OS |
| `system` | System | system | follows prefers-color-scheme, including changes |

On change apply immediately then attempt to persist the lowercase value, including `light`. Catch storage read and write exceptions independently. A failed write still changes this document, reload reads whatever remains. No cross-tab listener. With JS disabled the host stays empty, the page remains light and all links work. Test additionally with stored `DARK` (Light, original string untouched), System and a dark-to-light OS change (attribute stays system), and blocked storage (Dark works until reload if reads remain blocked).

## Appearance and retained assets

Use `site/styles.css` and the verbatim `site/tokens.css` mirror. Retain the baseline token sheet, font declarations with unicode ranges, font binaries, licence, favicon, social image and inline SVG paths from Git. For example, extract a single asset in a fresh tree with its parent directory present using `git show 77a51ae:site/favicon.svg > site/favicon.svg`. No remote asset fetch at runtime.

- Light background mixes 18% azurite into white, white surfaces, black 2 px borders, 5 px corners and hard 4 px offset shadows. Dark background #17191d and surfaces #2a2e36. Use #4fb3e8 as fill with black text, including the status and checked segment. Keep links in text colour, visible focus rings and an underline on the selected radio. Use 44 px minimum target heights for nav, action links and segments.
- `site/fonts.css` uses Space Grotesk for body and headings and JetBrains Mono for labels. Eight `site/fonts/{space-grotesk,jetbrains-mono}-{500,700}-{latin,latin-ext}.woff2` files, normal style, swap display, Fontsource 5.3.1 provenance, SIL OFL 1.1 in `site/fonts/LICENSE.txt`. Ignore the older README references to Plex and forced dark mode.
- Centre a 1200 px maximum wrapper with safe-area-aware padding. Use token steps 6, 4 and 2 for h1–h3, uppercase mono eyebrows, two equal hero columns and three equal cards. At ≤640 px stack hero and cards, give header nav its own row, wrap table text and increase scroll padding to clear the sticky header. Footer and status wrap. No signature animation. Return link presses into its shadow on hover/active. Reduced motion disables movement and transitions.
- Compare against `docs/screenshots/{home,404}-{375,1440}.png` by eye. The committed `site/img/og-eurorack.png` IHDR measures **539 × 637** despite the 1200 × 630 metadata and README. Retain the bytes and metadata for parity. A corrected capture and cache refresh would be separate work.

## Local and hosted operation

`package.json` defines private ESM package `epsilon-eurorack-site`. No build command or production dependencies. For a fully provisioned development environment use Node.js ≥24 and npm with `package-lock.json`. Dev pins are @axe-core/playwright 4.14.0, @playwright/test 1.65.1, html-validate 11.21.1 and linkedom 0.18.15. From repo root the normal setup and verification commands are

```sh
npm ci
npx playwright install chromium
npm test
npm run serve
```

Setup requires package and browser access unless cached. Preview alone runs on Node core via `node tests/server.mjs`, stops with Ctrl+C and binds only `http://127.0.0.1:4173`. Resolve the decoded URL pathname under `site/`, ignore queries, append index.html for trailing slash. Reject paths outside the root with 403, malformed decoding such as `/%ZZ` with 400. Read failures return 404 with the error document. Return successful files as 200.

| Extension | Preview Content-Type |
|---|---|
| .html | text/html; charset=utf-8 |
| .css, .svg, .png | text/css, image/svg+xml, image/png respectively |
| .woff2, .txt, .xml | font/woff2, text/plain, application/xml respectively |
| other, including .js | application/octet-stream |

Preview does not emulate hosting headers. `netlify.toml` publishes `site` unchanged with an empty command. The ignore predicate skips deploy previews unless the branch ends in `-preview`, leaving other contexts unaffected. Set `Cache-Control: public, max-age=31536000, immutable` on /img/* and /fonts/* and `X-Robots-Tag: noindex, nofollow` on /modules/*. Environment names used are `CONTEXT`, `HEAD` and Playwright's `CI`. No application secrets or configuration file required. Domain provisioning, external destinations and hosting behaviour require independent access.

## Verification and parity checklist

`npm test` runs the following gates in sequence and stops on failure.

- [ ] `npm run check:html` validates every site HTML document against html-validate recommended rules with no-trailing-whitespace disabled (`.htmlvalidate.json`).
- [ ] `npm run check:links` runs `scripts/check-links.mjs` from the working directory. Recurse through site, parse HTML with linkedom, resolve href, src, og:image and twitter:image against page and optional base href, and CSS url() against its file. Ignore non-HTTP(S). For O require decoded paths inside site, existing files or directory index.html, and existing decoded fragment IDs. Require exactly [O/] as sitemap locations. Deduplicate other URLs and fetch serially with 30 s timeout each, require response.ok and cancel bodies. This gate needs network access. Missing assets, missing IDs, extra sitemap entries, timeouts and non-success responses fail the run.
- [ ] Require every HTML file under modules to contain a robots noindex token, case-insensitive, split on commas or whitespace. Reject anchor hrefs resolving into modules except literal same-document fragment references. Run `node --test scripts/check-links.test.mjs` independently offline with dependencies installed. Each fixture has a home-only sitemap and modules/draft.html with a #main skip link and matching main ID.

| Home href | Draft robots | Checker exit and expected stderr substring |
|---|---|---|
| modules/draft.html | noindex, nofollow | 1 · Draft module must stay unlinked |
| none | nofollow | 1 · Draft module needs a noindex directive |
| none | noindex, nofollow | 0 · no error |

- [ ] `playwright test` uses `playwright.config.mjs` and `tests/site.spec.mjs`, Chromium, zero retries, reduced motion, light OS by default and the preview server, reusable outside CI. For each of three direct HTML paths at 375 × 900 and 1440 × 900 emulate dark OS with fresh storage. Expect 200, fonts ready, zero axe violations, scrollWidth ≤ innerWidth, absent theme attribute and computed light. Tab focuses skip, Enter reveals main, h1 top ≥ header bottom, header links visible. Verify exact draft robots value. For the other pages scroll to top, blur focus and attach full-page PNGs.
- [ ] Two more browser tests give eight total. Request /missing-page → 404 → Return home → / with h1 containing “Open designs.” On / select Dark, reload, expect dark attribute and checked Dark, zero axe violations, then select Light and expect attribute removed.
- [ ] Manually check the extra theme failure vectors, #approach, error artwork, footer destinations, responsive screenshots and absence of public module links. Browser screenshots are attachments, with no automatic pixel comparison.
- [ ] Preserve `.github/workflows/checks.yml` and its action pins. Site checks runs job `check` for pull requests and pushes to main on ubuntu-latest, contents read only, 15 minute timeout, Node 24 with npm cache, npm ci, Playwright Chromium install with --with-deps, then npm test. Always upload `playwright-report/` and `test-results/` as `site-accessibility-and-screenshots` for 14 days.

## Migration

Rebuild in a branch retaining history and the baseline assets, lockfile, tests and review captures. Preserve root URLs, fragment IDs, file names, origin and theme key so links and existing preferences survive. No records to import or schema to migrate. Compare the rebuilt publish directory and run the gates before handoff. Keep this specification and test tooling outside the publish directory. For rollback restore the prior tracked site and hosting manifest together from the baseline in a reviewable change. Immutable asset URLs may remain cached for a year. Any production transition or cache intervention stays with the Oracle.
