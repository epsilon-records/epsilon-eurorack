import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, globSync } from 'node:fs';
import { parseHTML } from 'linkedom';

const read = path => readFileSync('site/' + path, 'utf8');

test('humans.txt follows the humanstxt.org format', () => {
  const humans = read('humans.txt');
  assert.ok(humans.includes('/* TEAM */'));
  assert.ok(humans.includes('/* SITE */'));
  for (const field of [
    'Founder/Engineer: Nathaniel Houk',
    'Organization: Epsilon Records',
    'Location: Amsterdam, Netherlands',
    'Contact: hello@epsilonrecords.com',
    'Language: English',
    'Doctype: HTML5',
    'Standards: HTML5, CSS3, JavaScript',
  ]) assert.ok(humans.includes(field), field);
  assert.match(humans, /^Last update: \d{4}-\d{2}-\d{2}$/m);
  assert.ok(humans.includes('Components:'));
  assert.ok(humans.includes('Software:'));
});

test('every page links to humans.txt as the author resource', () => {
  for (const path of globSync('**/*.html', { cwd: 'site' })) {
    const { document } = parseHTML(read(path));
    const link = document.querySelector('link[rel="author"]');
    assert.equal(link.getAttribute('href'), '/humans.txt', path);
    assert.equal(link.getAttribute('type'), 'text/plain', path);
  }
});
