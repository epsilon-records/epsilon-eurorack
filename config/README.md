# Lighthouse gates

Two checks use the thresholds in `netlify.toml`. Only the first can stop a deploy.

| Check | Where | Lighthouse | Runs | Score used |
| --- | --- | --- | --- | --- |
| `@netlify/plugin-lighthouse` | Every Netlify build, before the deploy goes live | 9 | 1 | That single run |
| `npm run check:lighthouse` | Pull request checks and local use | 12 | 3 | Median of the three |

**The deploy gate does not use the median.** The plugin has no option for repeat runs. Listing the page three times under `audits` would not help: every entry must pass, so the gate would become stricter.

One slow run can therefore block a deploy of a page that is fine. If that happens, read the scores in the Netlify deploy log and retry the deploy. Do not lower a threshold.

## Thresholds

All four are `1.0`: `performance`, `accessibility`, `best-practices` and `seo`. They are fractions, so `1.0` is a score of 100. The third key has a hyphen. Changing any of them needs the owner's approval, and a unit test fails if one changes.

`fail_deploy_on_score_thresholds` must be the string `"true"`. The plugin then runs in `onPostBuild` and fails the build. With any other value it runs after the deploy is live and cannot stop it.

## What the plugin audits

- It serves `site/` from its own local server and audits the home page on the mobile settings. Headers from `netlify.toml` are not applied, so the `noindex` header on previews does not affect the SEO score.
- Netlify picks the plugin version from its plugin directory (6.0.1 on 23 December 2026), because the plugin is not in `package.json`.
- If Chrome cannot start, the plugin logs the error but lets the deploy through. Tested with 6.0.6. A deploy log without four scores means the gate did not run.
- Deploy previews build only for branches ending in `-preview`, so other pull requests get only the median check.

## The median check

`scripts/lighthouse-median.mjs` serves `site/`, runs Lighthouse three times and fails if the median of any category is below its threshold. A run that errors fails the check.

The Lighthouse versions differ and weigh performance differently, so passing this check does not guarantee that the plugin passes.

```sh
npm ci
npx playwright install chromium
npm run check:lighthouse
```

Port 4173 must be free. Optional settings: `LIGHTHOUSE_RUNS` changes the number of runs, `LIGHTHOUSE_URL` audits a server that is already running, and `CHROME_PATH` picks the browser.
