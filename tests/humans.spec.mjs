import { test, expect } from '@playwright/test';

test('humans.txt is served as text/plain with both required sections', async ({ request }) => {
  const response = await request.get('/humans.txt');
  expect(response.status()).toBe(200);
  expect(response.headers()['content-type']).toContain('text/plain');
  const body = await response.text();
  expect(body).toContain('/* TEAM */');
  expect(body).toContain('/* SITE */');
  expect(body).toContain('Nathaniel Houk');
  expect(body).toContain('hello@epsilonrecords.com');
  expect(body).toContain('Language: English');
  expect(body).toContain('Doctype: HTML5');
});
