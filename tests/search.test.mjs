import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import test from 'node:test';
import { findMatches, normalizeQuery, prepareSearch } from '../lab-assets/search-query.mjs';
import { templates } from '../lab-assets/templates.mjs';

const dist = new URL('../dist/', import.meta.url);
const read = path => readFileSync(new URL(path, dist), 'utf8');
const [version] = readdirSync(new URL('lab-assets/', dist));
const index = JSON.parse(read(`lab-assets/${version}/search-index.json`));
const search = prepareSearch(index);

test('site headers expose a search field and the lab toolbar exposes its search dialog', () => {
  const files = readdirSync(dist, { recursive: true }).filter(path => path.endsWith('.html'));
  assert.equal(files.length, 2 * templates.length + 26);
  for (const file of files) {
    const html = read(file.replaceAll('\\', '/'));
    if (/<body class="lab-page workbench-page">/.test(html)) {
      assert.match(html, /class="app-titlebar"[\s\S]*?class="lab-button site-search-trigger"[^>]*aria-haspopup="dialog" aria-controls="site-search"/);
      assert.doesNotMatch(html, /site-menu-toggle|site-menu\.mjs/);
    } else {
      assert.match(html, /<header class="lab-nav"[\s\S]*?<form class="site-search-form" role="search"/);
      assert.match(html, /<button type="button" class="lab-button site-menu-toggle" aria-controls="site-navigation" aria-expanded="false"[^>]*>[\s\S]*?<nav class="lab-nav-links" id="site-navigation"/);
      assert.ok(html.includes(`src="/lab-assets/${version}/site-menu.mjs"`), file);
      const label = html.includes('<html lang="id">') ? 'Cari di ECSchema' : 'Search ECSchema';
      const input = html.match(/<input [^>]* id="site-header-query"[^>]*>/)?.[0];
      assert.ok(input?.includes(`aria-label="${label}"`), file);
      assert.ok(input.includes(`placeholder="${label}"`), file);
      assert.doesNotMatch(html, /<label [^>]*for="site-header-query"/);
    }
    assert.match(html, /<dialog class="lab-dialog site-search-dialog" id="site-search"/);
    assert.ok(html.includes(`src="/lab-assets/${version}/site-search.mjs"`), file);
    assert.ok(html.includes(`href="/lab-assets/${version}/site-search.css"`), file);
  }
});

test('the search index covers the sitemap, private-policy pages and specific lab activities with valid destinations', () => {
  const sitemap = [...read('sitemap.xml').matchAll(/<loc>https:\/\/ecschema\.com([^<]+)<\/loc>/g)].map(([, route]) => route);
  const routes = new Set(index.map(entry => entry.url));
  for (const route of [...sitemap, '/id/privacy/', '/en/privacy/']) assert.ok(routes.has(route), route);
  assert.equal(routes.size, 2 * (templates.length * 2 + 58 + 8));
  for (const lang of ['id', 'en']) {
    for (const id of ['meter','fft','bode','noise','timing','serial','diagnosis','exchange']) {
      assert.ok(routes.has('/' + lang + '/tutorial/#guide-' + id));
    }
  }
  for (const route of ['/id/tutorial/#layar-penuh', '/en/tutorial/#full-screen']) assert.ok(routes.has(route), route);
  for (const entry of index) {
    const url = new URL(entry.url, 'https://ecschema.com');
    assert.equal(url.origin, 'https://ecschema.com');
    assert.ok(url.pathname.startsWith(`/${entry.lang}/`));
    const page = read(`${url.pathname.slice(1)}index.html`);
    if (url.hash) assert.ok(page.includes(`id="${url.hash.slice(1)}"`), url.href);
    if (url.search) assert.ok(templates.some(lesson => lesson.slug === url.searchParams.get('circuit')), url.href);
  }
});

test('queries normalize electronics units and prioritize a fitting localized result without duplicate translations', () => {
  assert.equal(normalizeQuery('Ohm’s Law, 12V, 10 µF, 2 kΩ'), 'ohms law 12 v 10 uf 2 kohm');
  const ohm = findMatches(search, 'Hukum Ohm', 'id');
  assert.equal(ohm[0].title, 'Hukum Ohm');
  assert.ok(ohm.some(entry => entry.url === '/id/circuits/ohms-law/'));
  assert.ok(ohm.some(entry => entry.url === '/id/lab/?circuit=ohms-law'));
  assert.equal(new Set(ohm.map(entry => entry.key)).size, ohm.length);
  assert.equal(findMatches(search, 'Ohm’s law', 'en')[0].lang, 'en');
  assert.equal(findMatches(search, 'transistor', 'id').find(entry => entry.key === 'article:bjt-zener-regulator').lang, 'id');
  assert.equal(findMatches(search, 'voltage regulator', 'id').find(entry => entry.key === 'article:bjt-zener-regulator').lang, 'en');
  assert.ok(findMatches(search, 'adaptor 12v', 'id').some(entry => entry.url === '/id/circuits/power-supply-12v/'));
  assert.ok(findMatches(search, 'ESP32', 'id').slice(0, 5).some(entry => entry.lang === 'id' && entry.kind === 'example'));
});

test('search reaches article prose, tutorial steps, troubleshooting cards, and multimeter exercises', () => {
  assert.ok(findMatches(search, 'tegangan kapasitor tetap kontinu', 'id').some(entry => entry.url === '/id/circuits/rc-charge-discharge/'));
  assert.ok(findMatches(search, 'rakit dari nol', 'id').some(entry => entry.url === '/id/tutorial/#rakit-dari-nol'));
  assert.ok(findMatches(search, 'two 1 kΩ resistors together measure 500 Ω', 'en').some(entry => entry.url === '/en/lab/#meter-practice-resistance'));
  assert.ok(findMatches(search, 'LED tidak menyala', 'id').some(entry => entry.url === '/id/lab/troubleshooting/#mission-led'));
  const radio = findMatches(search, 'Montir Radio', 'id')[0];
  assert.equal(radio.kind, 'course');
  assert.equal(radio.url, '/id/kursus/montir-radio/');
  assert.ok(findMatches(search, 'Diagnosis dan rakit sendiri', 'id').some(entry => entry.kind === 'module' && entry.url === '/id/kursus/montir-radio/#assembly'));
  assert.equal(findMatches(search, 'Montir Speaker', 'id')[0].url, '/id/kursus/montir-speaker/');
  assert.equal(findMatches(search, 'Speaker Repair', 'en')[0].url, '/en/courses/speaker-repair/');
  assert.ok(findMatches(search, 'Uji crossover woofer dan tweeter', 'id').some(entry => entry.kind === 'module'
    && entry.url === '/id/kursus/montir-speaker/#crossover'));
  assert.equal(findMatches(search, 'Montir Amplifier', 'id')[0].url, '/id/kursus/montir-amplifier/');
  assert.equal(findMatches(search, 'Amplifier Repair', 'en')[0].url, '/en/courses/amplifier-repair/');
  assert.ok(findMatches(search, 'Diagnosis gangguan amplifier', 'id').some(entry => entry.kind === 'module'
    && entry.url === '/id/kursus/montir-amplifier/#troubleshooting'));
  assert.equal(findMatches(search, 'Amplifier Kelas AB', 'id')[0].url, '/id/kursus/montir-amplifier/kelas-ab/');
  assert.equal(findMatches(search, 'Class AB Amplifier', 'en')[0].url, '/en/courses/amplifier-repair/class-ab/');
  assert.equal(findMatches(search, 'Montir Sound System', 'id')[0].url, '/id/kursus/montir-sound-system/');
  assert.equal(findMatches(search, 'Sound System Repair', 'en')[0].url, '/en/courses/sound-system-repair/');
  assert.ok(findMatches(search, 'Uji kontrol nada dan bypass', 'id').some(entry => entry.kind === 'module'
    && entry.url === '/id/kursus/montir-sound-system/#tone-bypass'));
  assert.deepEqual(findMatches(search, 'qzxnovalue', 'en'), []);
  assert.deepEqual(findMatches(search, ' ', 'id'), []);
});
