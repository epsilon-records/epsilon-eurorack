import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, globSync } from 'node:fs';
import { parseHTML } from 'linkedom';

const home = 'https://eurorack.epsilonrecords.com/';
const read = path => readFileSync('site/' + path, 'utf8');

test('cards, canonical URLs and crawler inventory match the static pages', () => {
  const titles = new Set();
  const descriptions = new Set();
  const publicUrls = [];
  for (const path of globSync('**/*.html', { cwd: 'site' })) {
    const { document } = parseHTML(read(path));
    const meta = key => document.querySelector(`meta[name="${key}"],meta[property="${key}"]`)?.getAttribute('content');
    const url = new URL(path === 'index.html' ? '/' : path, home).href;
    assert.equal(document.querySelector('link[rel=canonical]').getAttribute('href'), url);
    assert.equal(meta('og:url'), url);
    for (const [set, value] of [[titles, document.title], [descriptions, meta('description')]]) {
      assert.ok(value && !set.has(value), path);
      set.add(value);
    }
    for (const prefix of ['og', 'twitter']) {
      assert.equal(meta(prefix + ':title'), document.title);
      assert.equal(meta(prefix + ':description'), meta('description'));
      assert.equal(meta(prefix + ':image'), home + 'img/og-eurorack.png');
      assert.ok(meta(prefix + ':image:alt'));
    }
    if (path !== 'index.html') assert.match(meta('robots'), /noindex/);
    else {
      assert.equal(meta('robots'), undefined);
      publicUrls.push(url);
      const data = document.querySelector('script[type="application/ld+json"]').textContent;
      assert.ok(!data.includes('<'));
      const site = JSON.parse(data);
      assert.equal(site['@type'], 'WebSite');
      assert.equal(site.url, url);
      assert.equal(site.publisher['@type'], 'Organization');
      assert.equal(site.publisher.name, 'Epsilon Records');
    }
    const manifest = JSON.parse(read(document.querySelector('link[rel=manifest]').getAttribute('href')));
    assert.equal(manifest.theme_color, meta('theme-color'));
    read(manifest.icons[0].src);
  }
  assert.deepEqual(publicUrls, [home]);
  assert.deepEqual([...read('sitemap.xml').matchAll(/<loc>(.*?)<\/loc>/g)].map(m => m[1]), publicUrls);
  assert.ok(read('robots.txt').includes('Sitemap: ' + home + 'sitemap.xml'));
  assert.ok(read('llms.txt').includes('](' + home + ')'));
});
