# Lighthouse gates

Two checks score the home page with Lighthouse on its mobile settings. Both run it three times, take the median score of each category and compare it with the thresholds in `netlify.toml`. They share the code in `scripts/lighthouse-median.mjs`.

| Check | Where | If a median is too low |
| --- | --- | --- |
| `plugins/lighthouse-gate` | Every Netlify build, before the deploy goes live | The deploy fails |
| `npm run check:lighthouse` | Pull request checks and local use | The check fails |

The median means one slow run out of three does not block a good page.

## Thresholds

All four are `1.0`: `performance`, `accessibility`, `best-practices` and `seo`. They are fractions, so `1.0` is a score of 100. The third key has a hyphen. Changing any of them needs the owner's approval, and a unit test fails if one changes.

## The deploy gate

- It installs Playwright's Chromium, serves `site/` locally and runs in `onPostBuild`, before Netlify publishes.
- It fails the deploy if it cannot score the page. That covers a browser that does not install or start, a run without scores and a missing threshold. All three runs must give scores.
- Headers from `netlify.toml` are not applied, so the `noindex` header on previews does not affect the SEO score.
- Deploy previews build only for branches ending in `-preview`, so other pull requests get only the pull request check.
- Its packages come from `devDependencies`, so Netlify must install those.

It replaced `@netlify/plugin-lighthouse`, which runs once per build and lets a deploy through when Chrome cannot start.

If the gate blocks a deploy, read the three runs in the deploy log and fix the page. Do not lower a threshold.

## Running it locally

```sh
npm ci
npx playwright install chromium
npm run check:lighthouse
```

Port 4173 must be free. Optional settings: `LIGHTHOUSE_RUNS` changes the number of runs, `LIGHTHOUSE_URL` audits a server that is already running, and `CHROME_PATH` picks the browser. The deploy gate always uses three runs of `site/`.
