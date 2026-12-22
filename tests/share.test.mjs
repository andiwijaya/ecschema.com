import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { runInNewContext } from 'node:vm';
import { templates } from '../lab-assets/templates.mjs';

const origin = 'https://ecschema.com';
const bytes = path => readFileSync(new URL('../dist' + path, import.meta.url));
const page = path => bytes(path + 'index.html').toString('utf8');
const escapeHTML = value => value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

function previewJPEG(image) {
  const jpeg = bytes(image);
  assert.ok(jpeg.length < 600_000 && jpeg.readUInt16BE(0) === 0xffd8, image);
  const sof = jpeg.indexOf(Buffer.from([0xff, 0xc0]));
  assert.ok(sof > 0, image);
  assert.deepEqual([jpeg.readUInt16BE(sof + 7), jpeg.readUInt16BE(sof + 5)], [1200, 630], image);
  return jpeg;
}

test('the collection has its own localized Share button and matching WhatsApp metadata', () => {
  for (const [lang, name, label] of [
    ['en', 'Interactive Circuits', 'Share collection'], ['id', 'Rangkaian Interaktif', 'Bagikan koleksi']
  ]) {
    const route = `/${lang}/circuits/`;
    const html = page(route);
    const [head, body] = html.split('</head>');
    const title = `${templates.length} ${name}`;
    const description = head.match(/<meta name="description" content="([^"]+)"/)?.[1];
    const image = head.match(/property="og:image" content="https:\/\/ecschema\.com([^"]+)"/)?.[1];
    assert.match(image, /^\/lab-assets\/[a-f0-9]{12}\/circuit-collection\.jpg$/);
    previewJPEG(image);
    assert.ok(description && head.includes(`rel="canonical" href="${origin}${route}"`));
    for (const [key, value] of Object.entries({ title, description, url: origin + route, 'image:width': 1200, 'image:height': 630 })) {
      assert.ok(head.includes(`property="og:${key}" content="${value}"`), key);
    }
    const hero = body.split('<div class="example-grid">')[0];
    assert.ok(hero.includes(`<h1>${title}</h1>`) && hero.includes(label));
    assert.ok(hero.includes(`data-share="${route}" data-title="${title}" data-share-description="${description}" data-share-image="${image}"`));
    assert.equal(body.split(`data-share="${route}"`).length, 2);
    assert.equal(body.match(/data-share="/g).length, templates.length + 1);
  }
});

test('every example shares a localized, crawlable lab with its own circuit image', () => {
  const hashes = new Set();
  for (const lang of ['id', 'en']) {
    const catalogs = [page('/' + lang + '/'), page('/' + lang + '/circuits/'), page('/' + lang + '/lab/')];
    if (lang === 'en') catalogs.push(page('/'));
    for (const lesson of templates) {
      const { slug } = lesson;
      const [title, description] = lesson[lang].map(escapeHTML);
      const route = `/${lang}/lab/${slug}/`;
      const html = page(route);
      const head = html.split('</head>')[0];
      const image = head.match(/property="og:image" content="https:\/\/ecschema\.com([^"]+)"/)?.[1];
      assert.match(image, new RegExp(`^/lab-assets/[a-f0-9]{12}/preview-${lang}-${slug}\\.jpg$`), route);
      assert.ok(head.includes(`<title>${title} | ECSchema</title>`), route);
      assert.ok(head.includes(`rel="canonical" href="${origin}${route}"`), route);
      assert.doesNotMatch(head, /http-equiv="refresh"/i);
      for (const [key, expected] of Object.entries({
        title, description, url: origin + route, 'image:alt': title, 'image:width': 1200, 'image:height': 630
      })) {
        assert.equal(head.split(`property="og:${key}"`).length, 2, route);
        assert.ok(head.includes(`property="og:${key}" content="${expected}"`), route + ' ' + key);
      }
      for (const locale of ['id', 'en']) {
        assert.ok(head.includes(`hreflang="${locale}" href="${origin}/${locale}/lab/${slug}/"`), route);
      }
      assert.ok(html.includes(`id="lab" data-circuit="${slug}"`), route);
      assert.ok(html.includes(`id="circuit-name">${title}</h2>`), route);
      assert.match(html, /<script type="module" src="[^"]+\/lab\.mjs">/);
      const jpeg = previewJPEG(image);
      hashes.add(createHash('sha256').update(jpeg).digest('hex'));
      const button = `data-share="${route}" data-title="${title}" data-share-description="${description}" data-share-image="${image}"`;
      for (const listing of [...catalogs, page(`/${lang}/circuits/${slug}/`), html]) {
        assert.equal(listing.split(button).length, 2, route);
      }
    }
  }
  assert.equal(hashes.size, 2 * templates.length);
});

test('switching between the collection and cards refreshes WhatsApp, preview, clipboard and native sharing', async () => {
  const named = {};
  const element = (dataset = {}) => ({
    dataset, classList: { toggle() {} }, removeAttribute() {}, select() {}, showModal() {},
    addEventListener(name, callback) { this[name] = callback; },
    querySelector(key) { return named[key] ??= element(); }
  });
  const dialog = element();
  const [first, second] = ['id', 'en'].map((lang, i) => {
    const { slug, [lang]: [title, shareDescription] } = templates[i];
    return element({ title, shareDescription, shareImage: `preview-${lang}-${slug}.jpg`, share: `/${lang}/lab/${slug}/` });
  });
  const collection = element({ title: 'Collection', shareDescription: 'All circuits', shareImage: 'circuit-collection.jpg', share: '/en/circuits/' });
  let copied, native;
  runInNewContext(readFileSync(new URL('../lab-assets/share.mjs', import.meta.url), 'utf8'), {
    document: { querySelector: () => dialog, querySelectorAll: () => [collection, first, second] },
    location: { origin }, URL,
    navigator: { clipboard: { writeText(value) { copied = value; } }, share(payload) { native = payload; } }
  });
  for (const button of [collection, first, second, collection]) {
    button.click();
    const { title, share, shareDescription, shareImage } = button.dataset;
    assert.equal(named['#share-preview'].hidden, false);
    assert.equal(named.strong.textContent, title);
    assert.equal(named.span.textContent, shareDescription);
    assert.equal(named.img.src, shareImage);
    const wa = named['[data-whatsapp]'];
    assert.equal(wa.hidden, false);
    assert.equal(wa.href, 'https://wa.me/?text=' + encodeURIComponent(origin + share));
    await named['[data-copy]'].click();
    await named['[data-native]'].click();
    assert.equal(copied, origin + share);
    assert.equal(native.title, title);
    assert.equal(native.url, copied);
  }
});
