// Median-of-N Lighthouse gate for the static Eurorack site.
//
// Pull request check only. It runs Lighthouse several times against site/ and
// fails when a category median is below the thresholds in netlify.toml. The
// Netlify plugin that gates deploys audits once and does not use this median.
// See config/README.md.
import { spawn } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import lighthouse from 'lighthouse';
import { getChromePath, launch } from 'chrome-launcher';

export const CATEGORY_IDS = ['performance', 'accessibility', 'best-practices', 'seo'];

const root = fileURLToPath(new URL('..', import.meta.url));
const chromeFlags = ['--headless=new', '--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage'];

// Middle value of an odd-length list; mean of the two middle values otherwise.
export function median(values) {
  if (values.length === 0) throw new Error('median needs at least one value');
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

// Read the Lighthouse thresholds straight from netlify.toml so the deploy gate
// and this check cannot drift apart.
export function parseThresholds(toml) {
  const section = toml.match(/\[plugins\.inputs\.thresholds\]\s*\n([\s\S]*?)(?=\n\[|$)/);
  if (!section) throw new Error('netlify.toml has no [plugins.inputs.thresholds] section');
  const thresholds = {};
  for (const line of section[1].split('\n')) {
    const match = line.match(/^\s*([A-Za-z-]+)\s*=\s*([0-9]*\.?[0-9]+)\s*$/);
    if (match) thresholds[match[1]] = Number(match[2]);
  }
  for (const id of CATEGORY_IDS) {
    if (!(id in thresholds)) throw new Error(`netlify.toml thresholds are missing '${id}'`);
  }
  return thresholds;
}

// A run that errored has null scores. Reject it, or the median could hide it.
export function readScores(lhr) {
  if (lhr.runtimeError) throw new Error(`Lighthouse failed: ${lhr.runtimeError.message}`);
  return Object.fromEntries(
    CATEGORY_IDS.map((id) => {
      const score = lhr.categories[id]?.score;
      if (typeof score !== 'number') throw new Error(`Lighthouse gave no score for '${id}'`);
      return [id, score];
    }),
  );
}

async function reachable(url) {
  try {
    await fetch(url);
    return true;
  } catch {
    return false;
  }
}

async function waitForServer(url, attempts = 100) {
  for (let i = 0; i < attempts; i++) {
    if (await reachable(url)) return;
    await sleep(100);
  }
  throw new Error(`Static site did not come up at ${url}`);
}

async function resolveChromePath() {
  if (process.env.CHROME_PATH) return process.env.CHROME_PATH;
  try {
    return getChromePath();
  } catch {
    // Fall back to the Chromium that `npx playwright install chromium` provides.
    const { chromium } = await import('@playwright/test');
    return chromium.executablePath();
  }
}

async function audit(url, chromePath) {
  const chrome = await launch({ chromePath, chromeFlags, logLevel: 'error' });
  try {
    const result = await lighthouse(url, {
      port: chrome.port,
      output: 'json',
      onlyCategories: CATEGORY_IDS,
      logLevel: 'error',
    });
    if (!result) throw new Error('Lighthouse returned no result');
    return readScores(result.lhr);
  } finally {
    await chrome.kill();
  }
}

async function main() {
  const thresholds = parseThresholds(await readFile(join(root, 'netlify.toml'), 'utf8'));
  const runs = Number(process.env.LIGHTHOUSE_RUNS ?? 3);
  if (!Number.isInteger(runs) || runs < 1) throw new Error('LIGHTHOUSE_RUNS must be a positive integer');
  const externalUrl = process.env.LIGHTHOUSE_URL;
  const url = externalUrl ?? 'http://127.0.0.1:4173/';
  const chromePath = await resolveChromePath();

  // Never reuse an unknown server: it could be serving another checkout.
  if (!externalUrl && (await reachable(url))) {
    throw new Error(`${url} is already in use; stop that server or set LIGHTHOUSE_URL to audit it`);
  }
  const server = externalUrl
    ? null
    : spawn(process.execPath, [join(root, 'tests/server.mjs')], { cwd: root, stdio: 'ignore' });

  try {
    await waitForServer(url);
    const runsScores = [];
    for (let i = 0; i < runs; i++) {
      const scores = await audit(url, chromePath);
      runsScores.push(scores);
      console.log(
        `run ${i + 1}/${runs}: ` +
          CATEGORY_IDS.map((id) => `${id}=${scores[id]}`).join(' '),
      );
    }

    const medians = Object.fromEntries(
      CATEGORY_IDS.map((id) => [id, median(runsScores.map((scores) => scores[id]))]),
    );
    console.log(`median of ${runs}: ` + CATEGORY_IDS.map((id) => `${id}=${medians[id]}`).join(' '));

    const failed = CATEGORY_IDS.filter((id) => medians[id] < thresholds[id]);
    if (failed.length > 0) {
      for (const id of failed) {
        console.error(`FAIL ${id}: median ${medians[id]} < threshold ${thresholds[id]}`);
      }
      process.exitCode = 1;
    } else {
      console.log('PASS: all category medians meet the netlify.toml thresholds');
    }
  } finally {
    if (server) server.kill();
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await main();
}
