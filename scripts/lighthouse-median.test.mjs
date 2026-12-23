import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { CATEGORY_IDS, median, parseThresholds, readScores } from './lighthouse-median.mjs';

test('median returns the middle value of an odd-length list', () => {
  assert.equal(median([1, 0.93, 1]), 1);
  assert.equal(median([0.9, 0.8, 1]), 0.9);
});

test('median averages the two middle values of an even-length list', () => {
  assert.equal(median([0.9, 1, 0.8, 1]), 0.95);
});

test('median rejects an empty list', () => {
  assert.throws(() => median([]), /at least one value/);
});

test('parseThresholds reads the fractions from netlify.toml', async () => {
  const toml = await readFile(new URL('../netlify.toml', import.meta.url), 'utf8');
  const thresholds = parseThresholds(toml);
  assert.deepEqual(thresholds, {
    performance: 1,
    accessibility: 1,
    'best-practices': 1,
    seo: 1,
  });
  for (const id of CATEGORY_IDS) assert.equal(thresholds[id], 1);
});

test('parseThresholds fails loudly when a category is missing', () => {
  const toml = '[[plugins]]\n  [plugins.inputs.thresholds]\n    performance = 1.0\n';
  assert.throws(() => parseThresholds(toml), /missing 'accessibility'/);
});

test('parseThresholds fails when the section is absent', () => {
  assert.throws(() => parseThresholds('[build]\n  publish = "site"\n'), /no \[plugins\.inputs\.thresholds\]/);
});

test('readScores returns the four category scores', () => {
  const categories = Object.fromEntries(CATEGORY_IDS.map((id) => [id, { score: 1 }]));
  assert.deepEqual(readScores({ categories }), Object.fromEntries(CATEGORY_IDS.map((id) => [id, 1])));
});

test('readScores rejects an errored run instead of letting the median hide it', () => {
  const categories = Object.fromEntries(CATEGORY_IDS.map((id) => [id, { score: 1 }]));
  assert.throws(() => readScores({ categories, runtimeError: { message: 'NO_FCP' } }), /NO_FCP/);
  categories.performance = { score: null };
  assert.throws(() => readScores({ categories }), /no score for 'performance'/);
});

test('the Netlify plugin is set to fail the deploy', async () => {
  const toml = await readFile(new URL('../netlify.toml', import.meta.url), 'utf8');
  assert.match(toml, /package = "@netlify\/plugin-lighthouse"/);
  assert.match(toml, /fail_deploy_on_score_thresholds = "true"/);
});
