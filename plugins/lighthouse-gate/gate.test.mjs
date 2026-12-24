import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { RUNS, runGate } from './gate.js';

const perfect = { performance: 1, accessibility: 1, 'best-practices': 1, seo: 1 };

// Netlify's failBuild throws, so the stub does too.
async function run({ thresholds = perfect, measure = async () => perfect, install = async () => {} } = {}) {
  const calls = { failed: [], shown: [], runs: [] };
  const utils = {
    build: {
      failBuild: (message, options) => {
        calls.failed.push([message, options?.error?.message].filter(Boolean).join(': '));
        throw new Error('build failed');
      },
    },
    status: { show: ({ summary }) => calls.shown.push(summary) },
  };
  const deps = {
    install,
    measure: (options) => {
      calls.runs.push(options.runs);
      return measure(options);
    },
  };
  await runGate({ inputs: { thresholds }, utils }, deps).catch((error) => {
    assert.equal(error.message, 'build failed');
  });
  return calls;
}

test('passes when every median meets its threshold, using three runs', async () => {
  const { failed, shown, runs } = await run();
  assert.equal(RUNS, 3);
  assert.deepEqual(runs, [3]);
  assert.deepEqual(failed, []);
  assert.match(shown[0], /median of 3: performance=1/);
});

test('fails the build once when a median is below its threshold', async () => {
  const { failed, shown } = await run({ measure: async () => ({ ...perfect, performance: 0.99 }) });
  assert.deepEqual(failed, ['Lighthouse gate: performance median 0.99 is below 1']);
  assert.deepEqual(shown, []);
});

test('fails the build when there are no scores', async () => {
  const { failed } = await run({ measure: async () => { throw new Error('Chrome did not start'); } });
  assert.deepEqual(failed, ['Lighthouse gate could not score the site: Chrome did not start']);
});

test('fails the build when Chromium cannot be installed', async () => {
  const saved = process.env.CHROME_PATH;
  delete process.env.CHROME_PATH;
  try {
    const { failed, runs } = await run({ install: async () => { throw new Error('no download'); } });
    assert.deepEqual(failed, ['Lighthouse gate could not score the site: no download']);
    assert.deepEqual(runs, []);
  } finally {
    if (saved !== undefined) process.env.CHROME_PATH = saved;
  }
});

test('fails the build when a threshold is missing or not a fraction', async () => {
  for (const thresholds of [undefined, { ...perfect, seo: undefined }, { ...perfect, seo: 100 }, { ...perfect, seo: '1' }]) {
    const { failed } = await run({ thresholds: thresholds ?? {} });
    assert.equal(failed.length, 1);
    assert.match(failed[0], /threshold/);
  }
});

test('netlify.toml uses this plugin', async () => {
  const toml = await readFile(new URL('../../netlify.toml', import.meta.url), 'utf8');
  assert.match(toml, /package = "\.\/plugins\/lighthouse-gate"/);
  assert.doesNotMatch(toml, /@netlify\/plugin-lighthouse/);
});

test('index.js exports only the event handler, as Netlify requires', async () => {
  assert.deepEqual(Object.keys(await import('./index.js')), ['onPostBuild']);
});
