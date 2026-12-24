// Netlify deploy gate: the median of three Lighthouse runs must meet every
// threshold. Anything that stops the gate from scoring the site fails the
// build, so a deploy never goes live unmeasured. See config/README.md.
import { execFile } from 'node:child_process';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';

export const RUNS = 3;

const browserCache = join(homedir(), '.cache', 'ms-playwright');

async function installChromium(cache) {
  // The cache only saves download time, so a cache error must not fail a build.
  await cache?.restore(browserCache).catch(() => {});
  await promisify(execFile)('npx', ['playwright', 'install', 'chromium'], { timeout: 300_000 });
  await cache?.save(browserCache).catch(() => {});
}

export async function runGate({ inputs, utils }, deps = {}) {
  let message;
  try {
    // Imported here so that a missing dependency also reaches failBuild.
    const median = await import('../../scripts/lighthouse-median.mjs');
    const { install = installChromium, measure = median.measure } = deps;
    const thresholds = median.checkThresholds(inputs?.thresholds);
    if (!process.env.CHROME_PATH) await install(utils.cache);
    const medians = await measure({ runs: RUNS });
    const failures = median.belowThreshold(medians, thresholds);
    if (failures.length === 0) {
      utils.status.show({ summary: `Lighthouse median of ${RUNS}: ${median.format(medians)}` });
      return;
    }
    // failBuild throws, so it is called once, outside this try block.
    message = `Lighthouse gate: ${failures.join('; ')}`;
  } catch (error) {
    return utils.build.failBuild('Lighthouse gate could not score the site', { error });
  }
  return utils.build.failBuild(message);
}
