import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import test from 'node:test';
import { layout, route, closestPoint } from '../lab-assets/schematic.mjs';
import { templateCircuit, templates } from '../lab-assets/templates.mjs';
import { tutorialImage } from '../tools/tutorial-content.mjs';
import { speakerModuleExamples, speakerModuleIds } from '../tools/speaker-course.mjs';
import { amplifierModuleExamples, amplifierModuleIds } from '../tools/amplifier-course.mjs';
import { classABModuleIds } from '../tools/class-ab-course.mjs';
import { soundSystemModuleExamples, soundSystemModuleIds } from '../tools/sound-system-course.mjs';
import { soundSystemFaults, soundSystemSlug } from '../lab-assets/sound-system-templates.mjs';

const output = new URL('../dist/', import.meta.url);
const site = 'https://ecschema.com';
const read = path => readFileSync(new URL(path, output), 'utf8');

test('the bilingual course menu leads to a shareable, six-module syllabus and its assembly workbench', () => {
  for (const [lang, menu, slug, label, share] of [
    ['id', 'kursus', 'montir-radio', 'Kursus', 'Bagikan kursus'],
    ['en', 'courses', 'radio-repair', 'Courses', 'Share course']
  ]) {
    const catalog = `${lang}/${menu}`;
    const course = `${catalog}/${slug}`;
    const syllabus = read(`${course}/index.html`);
    const listing = read(`${catalog}/index.html`);
    assert.ok(read(`${lang}/index.html`).includes(`href="/${catalog}/">${label}</a>`));
    assert.ok(listing.includes(`href="/${course}/"`));
    for (const page of [listing, syllabus]) {
      assert.ok(page.includes(`data-share="/${course}/"`));
      assert.ok(page.includes(`>${share}</button>`));
    }
    for (const module of ['supply', 'audio', 'mw', 'sw', 'fm', 'assembly']) {
      assert.ok(syllabus.includes(`href="#${module}"`));
      assert.ok(syllabus.includes(`id="${module}" aria-labelledby="${module}-heading"`));
    }
    assert.ok(syllabus.includes('href="#modules"'));
    assert.ok(syllabus.includes(`href="/${lang}/lab/?circuit=radio-mw-am&amp;setup=assembly" target="_blank"`));
    assert.match(syllabus, lang === 'id' ? /<img src="[^"]+\/radio-mw-schematic\.png"/ : /<img src="[^"]+\/en-radio-mw-schematic\.png"/);
    for (const slug of ['radio-mw-am', 'radio-sw-tuning', 'radio-fm-slope']) {
      assert.ok(syllabus.includes(`href="/${lang}/lab/?circuit=${slug}"`));
      const article = read(`${lang}/circuits/${slug}/index.html`);
      assert.ok(article.includes(`href="/${course}/"`));
    }
  }
});

test('the bilingual lab exposes both boards, the sketch editor and the three microcontroller exercises', () => {
  for (const lang of ['id', 'en']) {
    const lab = read(`${lang}/lab/index.html`);
    for (const marker of ['data-tool="uno"', 'data-tool="esp32"', 'data-action="micro-press"', 'data-action="micro-release"',
      'id="sketch-source"', 'id="sketch-serial"', 'data-action="sketch-apply"']) assert.ok(lab.includes(marker), marker);
    const index = read(`${lang}/circuits/index.html`);
    assert.match(index, /featured-example" data-example-card="arduino-enabled-blink"/);
    for (const slug of ['arduino-enabled-blink', 'arduino-adc-pwm', 'esp32-gpio-adc-pwm']) {
      const article = read(`${lang}/circuits/${slug}/index.html`);
      assert.ok(article.includes(`href="/${lang}/lab/${slug}/"`));
      assert.ok(article.includes(`data-share="/${lang}/lab/${slug}/"`));
    }
  }
});

test('Montir Speaker follows Montir Radio and links each module, the share control and the mono starter', () => {
  for (const [lang, catalog, speaker, radio] of [
    ['id', '/id/kursus/', 'montir-speaker', 'montir-radio'],
    ['en', '/en/courses/', 'speaker-repair', 'radio-repair']
  ]) {
    const path = catalog + speaker + '/';
    const listing = read(catalog.slice(1) + 'index.html');
    const syllabus = read(path.slice(1) + 'index.html');
    assert.ok(listing.indexOf(`href="${catalog + radio}/"`) < listing.indexOf(`href="${path}"`));
    for (const page of [listing, syllabus]) assert.ok(page.includes(`data-share="${path}"`));
    assert.equal([...syllabus.matchAll(/class="lab-panel lesson-content course-module" id="(?!finish)([^"]+)"/g)]
      .map(match => match[1]).join(), speakerModuleIds.join());
    for (const [index, id] of speakerModuleIds.entries()) {
      const section = syllabus.split(`id="${id}" aria-labelledby="${id}-heading"`)[1].split('</section>')[0];
      assert.ok(section.includes(`href="/${lang}/lab/?circuit=${speakerModuleExamples[index]}" target="_blank"`), id);
    }
    assert.ok(syllabus.includes(`href="/${lang}/lab/?circuit=speaker-mono&amp;setup=assembly" target="_blank"`));
    assert.match(syllabus, lang === 'id' ? /<img src="[^"]+\/speaker-mono-schematic\.png"/ : /<img src="[^"]+\/en-speaker-mono-schematic\.png"/);
    assert.ok(read('sitemap.xml').includes(`<loc>${site}${path}</loc>`));
  }
});

test('the third bilingual course links its six lessons, share button and two-stage amplifier workbench', () => {
  for (const [lang, catalog, speaker, amplifier] of [
    ['id', 'id/kursus/', 'montir-speaker', 'montir-amplifier'],
    ['en', 'en/courses/', 'speaker-repair', 'amplifier-repair']
  ]) {
    const path = catalog + amplifier + '/';
    const listing = read(catalog + 'index.html');
    const syllabus = read(path + 'index.html');
    assert.ok(listing.indexOf(`href="/${catalog + speaker}/"`) < listing.indexOf(`href="/${path}"`));
    for (const page of [listing, syllabus]) assert.ok(page.includes(`data-share="/${path}"`));
    assert.equal([...syllabus.matchAll(/class="lab-panel lesson-content course-module" id="(?!finish)([^"]+)"/g)]
      .map(match => match[1]).join(), amplifierModuleIds.join());
    for (const [index, id] of amplifierModuleIds.entries()) {
      const section = syllabus.split(`id="${id}" aria-labelledby="${id}-heading"`)[1].split('</section>')[0];
      assert.ok(section.includes(`href="/${lang}/lab/?circuit=${amplifierModuleExamples[index]}" target="_blank"`), id);
    }
    assert.ok(syllabus.includes(`href="/${lang}/lab/?circuit=amplifier-mono&amp;setup=assembly" target="_blank"`));
    assert.match(syllabus, lang === 'id' ? /<img src="[^"]+\/amplifier-mono-schematic\.png"/ : /<img src="[^"]+\/en-amplifier-mono-schematic\.png"/);
    assert.equal([...syllabus.matchAll(/<h5>(?:Tahap|Stage) [12] ·/g)].length, 2);
    assert.ok(read('sitemap.xml').includes(`<loc>${site}/${path}</loc>`));
    assert.ok(read(`${lang}/circuits/amplifier-mono/index.html`).includes(`href="/${path}"`));
  }
});

test('class AB is a discoverable bilingual follow-up with explicit crawl and click metadata', () => {
  const routes = {
    id: ['/id/kursus/montir-amplifier/', '/id/kursus/montir-amplifier/kelas-ab/'],
    en: ['/en/courses/amplifier-repair/', '/en/courses/amplifier-repair/class-ab/']
  };
  for (const [lang, [parent, path]] of Object.entries(routes)) {
    const html = read(path.slice(1) + 'index.html');
    assert.ok(read(parent.slice(1) + 'index.html').includes(`href="${path}"`));
    assert.ok(html.includes(`rel="canonical" href="${site + path}"`));
    assert.doesNotMatch(html, /name="robots"[^>]*noindex/);
    assert.match(html, lang === 'id' ? /property="og:image" content="https:\/\/ecschema\.com\/[^"]+\/class-ab-schematic\.png"/ : /property="og:image" content="https:\/\/ecschema\.com\/[^"]+\/en-class-ab-schematic\.png"/);
    const breadcrumbs = JSON.parse(html.match(/<script type="application\/ld\+json">([^<]+)<\/script>/)[1]);
    assert.equal(breadcrumbs['@type'], 'BreadcrumbList');
    assert.deepEqual(breadcrumbs.itemListElement.slice(1).map(item => item.item), [site + parent, site + path]);
    for (const [locale, [, translated]] of Object.entries(routes)) {
      assert.ok(html.includes(`hreflang="${locale}" href="${site + translated}"`));
    }
    const tracked = [...html.matchAll(/data-analytics-event="class_ab_lab_open" data-analytics-lesson="([^"]+)"/g)].map(x => x[1]);
    assert.deepEqual(tracked, [...classABModuleIds, 'workbench']);
    assert.ok(read('sitemap.xml').includes(`<loc>${site + path}</loc>`));
    assert.ok(html.includes(`href="/${lang}/lab/?circuit=push-pull-class-ab&amp;setup=assembly"`));
  }
});

test('Sound System Repair is fourth and links all modules, fault presets and the assembly workbench', () => {
  const routes = { id: '/id/kursus/montir-sound-system/', en: '/en/courses/sound-system-repair/' };
  for (const [lang, path] of Object.entries(routes)) {
    const catalog = lang === 'id' ? 'id/kursus/' : 'en/courses/';
    const listing = read(catalog + 'index.html');
    const html = read(path.slice(1) + 'index.html');
    assert.deepEqual([...listing.matchAll(/id="([\w-]+)-course-title"/g)].map(match => match[1]), ['radio', 'speaker', 'amplifier', 'sound-system']);
    assert.ok(listing.includes(`href="${path}"`));
    for (const page of [listing, html]) assert.ok(page.includes(`data-share="${path}"`));
    for (const [index, id] of soundSystemModuleIds.entries()) {
      const section = html.split(`id="${id}" aria-labelledby="${id}-heading"`)[1].split('</section>')[0];
      assert.ok(section.includes(`href="/${lang}/lab/?circuit=${soundSystemModuleExamples[index]}" target="_blank"`), id);
    }
    for (const slug of Object.values(soundSystemFaults)) assert.ok(html.includes(`href="/${lang}/lab/?circuit=${slug}"`));
    assert.ok(html.includes(`href="/${lang}/lab/?circuit=${soundSystemSlug}&amp;setup=assembly"`));
    assert.ok(html.includes(`rel="canonical" href="${site + path}"`));
    assert.match(html, lang === 'id' ? /property="og:image" content="https:\/\/ecschema\.com\/[^\"]+\/sound-system-schematic\.png"/ : /property="og:image" content="https:\/\/ecschema\.com\/[^\"]+\/en-sound-system-schematic\.png"/);
    assert.doesNotMatch(html, /name="robots"[^>]*noindex/);
    for (const [locale, translated] of Object.entries(routes)) assert.ok(html.includes(`hreflang="${locale}" href="${site + translated}"`));
    assert.ok(read('sitemap.xml').includes(`<loc>${site + path}</loc>`));
    const tracked = [...html.matchAll(/data-analytics-event="sound_system_lab_open" data-analytics-lesson="([^\"]+)"/g)].map(match => match[1]);
    assert.deepEqual(tracked, [...soundSystemModuleIds.slice(0, 5), ...Object.values(soundSystemFaults), 'assembly', 'workbench']);
  }
});

test('all rendered links and assets exist under the intended public routes', () => {
  const pages = readdirSync(output, { recursive: true }).filter(file => file.endsWith('.html'));
  assert.equal(pages.length, 4 * templates.length + 26);
  for (const page of pages) {
    const html = read(page.replaceAll('\\', '/'));
    assert.match(html, /<html lang="(?:en|id)">/);
    assert.match(html, /<link rel="canonical" href="https:\/\/ecschema.com\/[^"<]*">/);
    assert.match(html, /<meta name="description" content="[^"<]+">/);
    for (const match of html.matchAll(/\b(?:href|src|data-share)="(\/[^"#?]+)(?:[?#][^"]*)?"/g)) {
      const path = match[1].endsWith('/') ? `${match[1]}index.html` : match[1];
      assert.ok(existsSync(new URL(path.slice(1), output)), `${page} → ${path}`);
    }
  }
});

test('bilingual sitemap, article share and example deep links agree', () => {
  const sitemap = read('sitemap.xml');
  assert.equal([...sitemap.matchAll(/<loc>/g)].length, 4 * templates.length + 22);
  for (const lang of ['id', 'en']) {
    for (const { slug } of templates) {
      const article = `/${lang}/circuits/${slug}/`;
      const example = `/${lang}/lab/${slug}/`;
      const html = read(`${article.slice(1)}index.html`);
      assert.ok(sitemap.includes(`<loc>${site}${article}</loc>`));
      const share = html.match(/data-share="([^"]+)"/)?.[1];
      assert.equal(new URL(share, site).href, site + example);
      assert.ok(sitemap.includes(`<loc>${site}${example}</loc>`));
      assert.ok(html.includes(`href="${example}"`));
      assert.ok(read(`${lang}/lab/index.html`).includes(`data-share="${example}"`));
    }
  }
  assert.ok(read('robots.txt').includes(`${site}/sitemap.xml`));
});

test('the bilingual beginner’s guide links the homepage, Ohm’s law and the lab with shareable URLs', () => {
  const filenames = ['start', 'fullscreen', 'meter', 'meter-phone', 'resistor', 'parts', 'wire-start', 'wire-remove', 'wire-done', 'save', 'saved'];
  const sitemap = read('sitemap.xml');
  for (const lang of ['id', 'en']) {
    const path = `/${lang}/tutorial/`;
    const lab = `/${lang}/lab/`;
    const article = `/${lang}/circuits/ohms-law/`;
    const guide = read(`${lang}/tutorial/index.html`);
    const home = read(`${lang}/index.html`);
    assert.ok(home.indexOf('class="home-lab"') < home.indexOf('class="tutorial-promo"'));
    assert.ok(home.indexOf('class="tutorial-promo"') < home.indexOf('id="home-examples"'));
    for (const [device, size, attr] of [['phone', [390, 700], 'srcset'], ['desktop', [1280, 720], 'src']]) {
      const asset = home.match(new RegExp(`${attr}="/([^"]+/home-${lang}-${device}\\.webp)"[^>]*width="${size[0]}" height="${size[1]}"`));
      assert.ok(asset, device);
      const bytes = readFileSync(new URL(asset[1], output));
      assert.equal(bytes.toString('ascii', 8, 12), 'WEBP');
      assert.ok(bytes.length < 95_000, asset[1]);
    }
    assert.ok(home.includes(`href="${path}" data-analytics-event="tutorial_promo_click"`));
    assert.ok(read(`${lang}/lab/index.html`).includes(`href="${path}"`));
    assert.ok(read(`${lang}/circuits/ohms-law/index.html`).includes(`href="${path}"`));
    assert.ok(guide.includes(`href="${lab}?circuit=ohms-law" data-analytics-event="tutorial_lab_open"`));
    assert.ok(guide.includes(`href="${lab}#meter-practice"`));
    assert.ok(guide.includes(`href="${article}"`));
    assert.ok(guide.includes(`data-share="${path}"`));
    assert.match(guide, /id="share-dialog"/);
    assert.match(guide, /<script type="module" src="[^"]+\/share\.mjs"><\/script>/);
    assert.ok(guide.includes(`<link rel="canonical" href="${site}${path}">`));
    assert.ok(guide.includes(`<meta property="og:url" content="${site}${path}">`));
    assert.match(guide, new RegExp(`property="og:image" content="${site}/lab-assets/[a-f0-9]+/tutorial-${lang}-meter\\.jpg"`));
    const { width: promoWidth, height: promoHeight } = tutorialImage(lang, 'meter');
    assert.match(home, new RegExp(`class="tutorial-promo"[\\s\\S]*?tutorial-${lang}-meter\\.jpg" width="${promoWidth}" height="${promoHeight}"`));
    assert.match(guide, /class="tutorial-figures tutorial-figures-phones"/);
    assert.doesNotMatch(guide, /noindex/);
    for (const [locale, route] of [['id', 'id'], ['en', 'en'], ['x-default', 'en']]) {
      assert.ok(guide.includes(`hreflang="${locale}" href="${site}/${route}/tutorial/"`));
    }
    assert.ok(sitemap.includes(`<loc>${site}${path}</loc>`));
    const ids = [...guide.matchAll(/class="tutorial-step" id="([^"]+)"/g)].map(match => match[1]);
    assert.equal(ids.length, 6);
    for (const id of ids) assert.ok(guide.includes(`href="#${id}"`));
    for (const shot of filenames) {
      const picture = guide.match(new RegExp(`<img src="/([^"]+/tutorial-${lang}-${shot}\\.jpg)" width="\\d+" height="\\d+" alt="[^"]+"`));
      assert.ok(picture, shot);
      const bytes = readFileSync(new URL(picture[1], output));
      assert.equal(bytes.readUInt16BE(), 0xffd8);
      assert.ok(bytes.length < 100_000, picture[1]);
    }
    for (const reading of ['12 V', '12 mA', '6 mA']) assert.ok(guide.includes(reading));
  }
});

test('tutorial exercises use localized screen captures and direct analysis links', () => {
  for (const lang of ['id', 'en']) {
    const guide = read(lang + '/tutorial/index.html');
    const sections = [...guide.matchAll(/class="tutorial-step tutorial-analysis" id="guide-([^"]+)"/g)];
    assert.equal(sections.length, 8);
    for (const [, id] of sections) assert.ok(guide.includes('href="#guide-' + id + '"'));
    for (const tab of ['measure','analog','digital','diagnosis&amp;case=peaks','exchange']) {
      assert.ok(guide.includes('href="/' + lang + '/lab/?analysis=' + tab + '"'));
    }
    for (const text of ['144 mW','72 mW','FFT','RMS','UART','SPI','I²C','COM']) assert.ok(guide.includes(text), text);
    const photos = [...guide.matchAll(/<img src="\/([^"]+\/tutorial-(id|en)-([\w-]+)\.jpg)" width="(\d+)" height="(\d+)" alt="([^"]+)"/g)];
    assert.equal(photos.length, 20);
    assert.equal(new Set(photos.map(row => row[3])).size, 20);
    for (const [, path, locale, shot, width, height] of photos) {
      assert.equal(locale, lang);
      const bytes = readFileSync(new URL(path, output));
      const header = bytes.indexOf(Buffer.from([0xff, 0xc0]));
      assert.ok(header > 0 && bytes.length < 100_000, path);
      assert.equal(bytes.readUInt16BE(header + 5), Number(height), path);
      assert.equal(bytes.readUInt16BE(header + 7), Number(width), path);
      assert.deepEqual(tutorialImage(lang, shot), { file: path.split('/').pop(), width: Number(width), height: Number(height) });
    }
    assert.ok(guide.indexOf('id="' + (lang === 'id' ? 'simpan-rangkaian' : 'save-the-circuit')) <
      guide.indexOf('id="' + (lang === 'id' ? 'rakit-dari-nol' : 'build-from-scratch')));
  }
});

test('lessons distinguish table types, scale, supply and localized ranges', () => {
  for (const lang of ['id', 'en']) {
    const lesson = slug => read(lang + '/circuits/' + slug + '/index.html');
    for (const { slug } of templates) {
      const html = lesson(slug);
      assert.doesNotMatch(html, /DC circuit articles|Artikel rangkaian DC/);
      if (lang === 'id') {
        const readings = html.match(/Hasil pengukuran yang diharapkan<\/h2><table>[\s\S]*?<\/table>/)?.[0] || '';
        assert.doesNotMatch(readings, /\d\.\d/);
      }
      if (/^(radio-|bjt-discrete-logic|bjt-schmitt-trigger)/.test(slug)) {
        assert.doesNotMatch(html, /<h2>(Waktu pulsa|Pulse timing)<\/h2>/);
        assert.match(html, /<h2>(Tabel kebenaran|Truth table|Ambang histeresis|Hysteresis thresholds|Pembawa uji dan sinyal hasil demodulasi|Test carrier and recovered signal)<\/h2>/);
      }
    }
    assert.ok(lesson('power-supply-12v').includes(lang === 'id' ? '11,69–11,99 V' : '11.69–11.99 V'));
    assert.ok(lesson('opamp-inverting').includes('±40 mA'));
    assert.ok(lesson('radio-mw-am').includes('f = 1/T'));
    assert.ok(lesson('rc-charge-discharge').includes('3 µF'));
    for (const time of (lang === 'id' ? ['56,06','56,1','60,5'] : ['56.06','56.1','60.5'])) assert.ok(lesson('solar-battery-charger').includes(time));
  }
});

test('both lab pages expose five DMM modes and exercises and all new component controls', () => {
  for (const lang of ['id', 'en']) {
    const html = read(`${lang}/lab/index.html`);
    for (const mode of ['voltage', 'current', 'resistance', 'continuity', 'diode']) {
      assert.ok(html.includes(`<option value="${mode}">`));
      assert.ok(html.includes(`data-meter-lesson="${mode}"`));
    }
    for (const type of ['diode', 'led', 'npn', 'pnp']) assert.ok(html.includes(`data-tool="${type}"`));
    assert.match(html, /data-right-tab="instruments" type="button" aria-controls="workspace-instruments"/);
    assert.match(html, /<output id="meter-value" aria-label="[^"]+" aria-live="polite"/);
    assert.ok(html.includes('<option value="v-ohm">V/Ω</option><option value="amp">A/mA</option>'));
    assert.ok(html.includes('data-tool="meter-red"') && html.includes('data-tool="meter-black"'));
  }
});

test('lab exercises and homepage examples use independent horizontal rows with all card actions', () => {
  for (const [route, ids] of [
    ['index.html', ['home-examples']],
    ...['id', 'en'].flatMap(lang => [
      [`${lang}/index.html`, ['home-examples']],
      [`${lang}/lab/index.html`, ['meter-practice', 'examples']]
    ])
  ]) {
    const html = read(route);
    assert.match(html, /<script type="module" src="[^"]+\/example-shelf\.mjs">/);
    for (const id of ids) {
      assert.ok(html.includes(`id="${id}" aria-labelledby="${id}-heading" data-example-shelf`));
      assert.ok(html.includes(`id="${id}-items" role="region" aria-labelledby="${id}-heading" tabindex="0"`));
      assert.equal(html.split(`aria-controls="${id}-items"`).length - 1, 2);
    }
    assert.equal([...html.matchAll(/data-example-card="/g)].length, templates.length);
    assert.equal([...html.matchAll(/data-share="\/(?:id|en)\/lab\/[a-z0-9-]+\/"/g)].length, templates.length);
    if (ids.includes('meter-practice')) assert.equal([...html.matchAll(/data-meter-lesson="/g)].length, 5);
  }
  assert.doesNotMatch(read('id/circuits/index.html'), /data-example-shelf/);
});

test('the free lab links each responsive workspace toggle to a panel and keeps circuit actions unique', () => {
  for (const lang of ['id', 'en']) {
    const lab = read(`${lang}/lab/index.html`);
    assert.match(lab, /<section id="workbench"[^>]* data-workspace>/);
    assert.match(lab, /<link rel="stylesheet" href="[^"]+\/workspace\.css">/);
    for (const panel of ['controls', 'parts', 'inspector', 'instruments', 'practice']) {
      assert.ok(lab.includes(`data-workspace-toggle="${panel}" aria-controls="workspace-${panel}"`));
      assert.equal(lab.split(`id="workspace-${panel}"`).length, 2);
    }
    for (const action of ['new', 'start', 'stop', 'save', 'reset', 'delete-selected']) {
      assert.equal(lab.split(`data-action="${action}"`).length, 2);
    }
    assert.match(lab, /class="workspace-right"[\s\S]*?id="workspace-instruments"[\s\S]*?id="workspace-inspector"[\s\S]*?id="workspace-results"/);
    assert.match(lab, /data-meter-adjust aria-controls="workspace-instruments"/);
    for (const panel of ['scope', 'sketch', 'output', 'diagnostics']) {
      assert.ok(lab.includes(`data-workspace-deck="${panel}" aria-expanded="false" aria-controls="deck-${panel}"`));
      assert.equal(lab.split(`id="deck-${panel}"`).length, 2);
    }
    assert.match(lab, /id="deck-scope"[\s\S]*?id="scope-panel"[\s\S]*?id="app-scope-tools"/);
    assert.match(lab, /id="open-dialog"[\s\S]*?id="workspace-practice"[\s\S]*?id="saved-list"[\s\S]*?id="example-query"/);
    assert.match(lab, /class="app-menubar"[\s\S]*?class="app-statusbar"[\s\S]*?class="app-bottom"/);
    const ids = [...lab.matchAll(/\sid="([^"]+)"/g)].map(match => match[1]);
    assert.equal(new Set(ids).size, ids.length);
    for (const action of ['try-ohms', 'entry-new', 'resume-draft', 'meter-place-pair', 'cancel-tool']) {
      assert.equal(lab.split(`data-action="${action}"`).length, 2);
    }
    for (const id of ['replace-dialog', 'parts-query', 'example-query', 'example-family', 'ohms-reading']) assert.ok(lab.includes(`id="${id}"`));
    assert.match(lab, /data-workspace-fullscreen aria-pressed="false"/);
    assert.match(lab, /aria-controls="workspace-lesson-notes"/);
    assert.doesNotMatch(read(`${lang}/lab/troubleshooting/index.html`), /data-workspace|workspace\.css/);
  }
});

test('both languages link to the mission catalog with a separate workbench', () => {
  for (const lang of ['id', 'en']) {
    const path = `/${lang}/lab/troubleshooting/`;
    assert.ok(read(`${lang}/lab/index.html`).includes(`href="${path}"`));
    const html = read(`${path.slice(1)}index.html`);
    for (const id of ['series', 'switch', 'resistance', 'divider', 'led']) assert.ok(html.includes(`data-mission-card="${id}"`));
    assert.ok(html.includes('data-mission-action="record"'));
    assert.ok(html.includes('id="mission-diagnosis"'));
    assert.ok(html.includes('data-mission-action="isolate"') && html.includes('id="mission-repair-action"'));
    assert.ok(!html.includes('id="save-dialog"'));
    assert.ok(!html.includes('id="current-toggle"'));
    assert.ok(read('sitemap.xml').includes(`<loc>${site}${path}</loc>`));
  }
});

test('the free lab exposes capacitor tools and transient controls in each language', () => {
  for (const lang of ['id', 'en']) {
    const html = read(`${lang}/lab/index.html`);
    assert.match(html, /data-tool="capacitor"/);
    assert.match(html, /data-tool="changeover"/);
    for (const action of ['step', 'charge', 'discharge']) assert.ok(html.includes(`data-action="${action}"`));
    for (const slug of ['rc-charge-discharge', 'led-capacitor-fade']) assert.ok(html.includes(`data-example="${slug}"`));
    assert.match(html, /<svg[^>]*id="transient-voltage"/);
    assert.match(html, /<svg[^>]*id="transient-current"/);
    assert.ok(!read(`${lang}/lab/troubleshooting/index.html`).includes('id="transient-panel"'));
  }
});

test('the free lab offers all three generator examples and keyboard-operable scope controls', () => {
  for (const lang of ['id', 'en']) {
    const html = read(`${lang}/lab/index.html`);
    for (const slug of ['signal-waveforms', 'rc-square-response', 'rc-low-pass']) {
      assert.ok(html.includes(`data-example="${slug}"`));
    }
    for (const tool of ['generator', 'scope-ch1', 'scope-ch2', 'scope-reference']) {
      assert.ok(html.includes(`data-tool="${tool}"`));
    }
    for (const key of ['timeDiv', 'ch1Div', 'ch2Div', 'trigger', 'level', 'edge', 'cursorA', 'cursorB']) {
      assert.ok(html.includes(`data-scope-field="${key}"`));
    }
    assert.match(html, /aria-expanded="false" aria-controls="scope-panel scope-probes"/);
    assert.ok(!read(`${lang}/lab/troubleshooting/index.html`).includes('id="scope-panel"'));
  }
});

test('desktop scope layouts share one plot, meter and probe controls across their mounting points', () => {
  for (const lang of ['id', 'en']) {
    const html = read(`${lang}/lab/index.html`);
    assert.match(html, /data-scope-open aria-controls="deck-scope" aria-expanded="false"/);
    assert.match(html, /data-scope-divider role="separator" aria-orientation="horizontal" aria-controls="workspace-schematic"/);
    assert.match(html, /data-scope-view="graph" aria-controls="desktop-scope-view"/);
    assert.match(html, /data-scope-details-toggle aria-controls="desktop-scope-details"/);
    for (const id of ['scope-plot', 'scope-probes', 'scope-settings-content', 'scope-focus-cursors', 'scope-quick-vpp-ch1', 'meter-panel']) {
      assert.equal(html.split(`id="${id}"`).length, 2, id);
    }
    assert.doesNotMatch(read(`${lang}/lab/troubleshooting/index.html`), /data-scope-open|desktop-scope-view/);
  }
});

test('V7 features the relay driver, all three examples and the magnetic controls in both languages', () => {
  for (const lang of ['id', 'en']) {
    const html = read(`${lang}/lab/index.html`);
    for (const tool of ['inductor', 'mosfet', 'relay']) assert.ok(html.includes(`data-tool="${tool}"`));
    for (const slug of ['rl-step-response', 'mosfet-led-switch', 'relay-driver']) assert.ok(html.includes(`data-example="${slug}"`));
    assert.match(html, /featured-example" data-example-card="relay-driver"/);
    assert.ok(html.includes('data-action="gate-on"') && html.includes('data-action="gate-off"'));
    assert.ok(html.includes('id="relay-position" aria-live="polite"'));
    assert.ok(!read(`${lang}/lab/troubleshooting/index.html`).includes('id="relay-monitor"'));
  }
});

test('V8 exposes its integrated circuits, five lessons and pulse measurements in both languages', () => {
  for (const lang of ['id', 'en']) {
    const html = read(`${lang}/lab/index.html`);
    for (const type of ['opamp', 'timer555', 'not', 'and', 'or', 'nand', 'nor', 'xor']) assert.ok(html.includes(`data-tool="${type}"`));
    for (const slug of ['555-enabled-blink', '555-single-pulse', 'opamp-comparator', 'opamp-voltage-follower', 'logic-truth-table']) {
      assert.ok(html.includes(`data-example="${slug}"`));
    }
    assert.match(html, /featured-example" data-example-card="555-enabled-blink"/);
    for (const key of ['scope-high-ch1', 'scope-duty-ch2', 'ic-controls', 'ic-monitor']) assert.ok(html.includes(`id="${key}"`));
    assert.ok(!read(`${lang}/lab/troubleshooting/index.html`).includes('id="ic-controls"'));
  }
});

test('V9 exposes the regulator, scope extrema and the featured supply with related articles', () => {
  for (const lang of ['id', 'en']) {
    const html = read(`${lang}/lab/index.html`);
    assert.match(html, /featured-example" data-example-card="power-supply-12v"/);
    assert.ok(html.includes('data-tool="regulator"') && html.includes('id="regulator-monitor"'));
    for (const key of ['scope-min-ch1', 'scope-max-ch1', 'scope-min-ch2', 'scope-max-ch2']) assert.ok(html.includes(`id="${key}"`));
    const article = read(`${lang}/circuits/power-supply-12v/index.html`);
    for (const slug of ['rectifier-half-wave', 'rectifier-full-wave']) assert.ok(article.includes(`href="/${lang}/circuits/${slug}/"`));
    assert.ok(read(`${lang}/circuits/opamp-inverting/index.html`).includes(`href="/${lang}/circuits/opamp-voltage-follower/"`));
  }
});

test('moving or rotating a symbol changes its geometry while terminal IDs stay stable', () => {
  const circuit = templateCircuit('ohms-law');
  const first = layout(circuit).get('R1:a');
  const r = circuit.components.find(component => component.id === 'R1');
  r.rotation = 90;
  r.x += 20;
  const second = layout(circuit).get('R1:a');
  assert.deepEqual([second.x - first.x, second.y - first.y], [68, -48]);
  assert.ok(circuit.wires.some(w => w.b === 'R1:a'));
  const line = route({ x: 0, y: 0 }, { x: 80, y: 40 });
  assert.deepEqual(closestPoint(line, { x: 42, y: 30 }), { x: 40, y: 30 });
});

test('a wire leaves a terminal outward even when its destination is behind the symbol', () => {
  const a = { x: 40, y: 50, direction: { x: -1, y: 0 } };
  const b = { x: 180, y: 50, direction: { x: -1, y: 0 } };
  const line = route(a, b);
  assert.ok(line[1].x < a.x);
  assert.ok(line.at(-2).x < b.x);
  assert.ok(line.slice(1).every((point, i) => point.x === line[i].x || point.y === line[i].y));
});
