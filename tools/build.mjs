import { createHash } from 'node:crypto';
import { mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { icStrings, labExperience, magneticStrings, meterStrings, powerStrings, scopeStrings, sketchStrings, strings, transientStrings, transistorStrings, workspaceStrings } from '../lab-assets/strings.mjs';
import { integratedTypes } from '../lab-assets/integrated.mjs';
import { boardTypes } from '../lab-assets/boards.mjs';
import { sketchLimit } from '../lab-assets/sketch.mjs';
import { scopeChannels, scopeLeads, timeDivisions, triggerEdges, voltDivisions } from '../lab-assets/scope.mjs';
import { meterLessons } from '../lab-assets/meter-lessons.mjs';
import { missionStrings } from '../lab-assets/mission-strings.mjs';
import { missionText, missions } from '../lab-assets/missions.mjs';
import { audioCases } from '../lab-assets/diagnostics.mjs';
import { templates } from '../lab-assets/templates.mjs';
import { solarSlug } from '../lab-assets/solar-template.mjs';
import { solarStrings } from '../lab-assets/solar-strings.mjs';
import { solarSpeeds, solarTypes } from '../lab-assets/solar-charge.mjs';
import { solarArticle } from './solar-article.mjs';
import { tutorial, tutorialImage } from './tutorial-content.mjs';
import { advancedTutorial } from './advanced-tutorial.mjs';
import { radioCourse, radioModuleExamples, radioModuleIds } from './radio-course.mjs';
import { radioAssemblySearch } from '../lab-assets/radio-templates.mjs';
import { speakerCourse, speakerModuleExamples, speakerModuleIds } from './speaker-course.mjs';
import { speakerAssemblySearch } from '../lab-assets/speaker-templates.mjs';
import { amplifierCourse, amplifierModuleExamples, amplifierModuleIds } from './amplifier-course.mjs';
import { amplifierAssemblySearch } from '../lab-assets/amplifier-course-templates.mjs';
import { classABCourse, classABModuleExamples, classABModuleIds } from './class-ab-course.mjs';
import { classABAssemblySearch } from '../lab-assets/class-ab-templates.mjs';
import { soundSystemCourse, soundSystemModuleExamples, soundSystemModuleIds } from './sound-system-course.mjs';
import { soundSystemAssemblySearch } from '../lab-assets/sound-system-templates.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const output = resolve(root, 'dist');
const origin = 'https://ecschema.com';
const sourceAssets = resolve(root, 'lab-assets');
const assets = [];
// The bytes hashed here must also be the bytes served from a Git checkout on Pages.
async function assetBytes(path) {
  const bytes = await readFile(path);
  return /\.(?:css|m?js|svg|txt)$/i.test(path) ? Buffer.from(bytes.toString('utf8').replaceAll('\r\n', '\n')) : bytes;
}
for (const file of (await readdir(sourceAssets)).sort()) assets.push([file, await assetBytes(join(sourceAssets, file))]);
assets.push(['base.css', await assetBytes(join(root, 'styles.css'))]);
const labAsset = file => `/lab-assets/${version}/${file}`;
const tutorialShot = (lang, shot) => {
  const { file, width, height } = tutorialImage(lang, shot);
  return { src: labAsset(file), width, height };
};
const screenshot = ({ src, width, height }, alt) =>
  `<img src="${src}" width="${width}" height="${height}" alt="${eh(alt)}" loading="lazy" decoding="async">`;
const pagePath = (lang, suffix = '') => `/${lang}/${suffix}`;
const labPath = lang => pagePath(lang, 'lab/');
const examplePath = (lang, slug) => `${labPath(lang)}${slug}/`;
function exampleImage(lang, lesson) {
  const file = `preview-${lang}-${lesson.slug}.jpg`;
  if (!assets.some(([name]) => name === file)) throw Error(`Missing ${file}. Run node tools/render-share-images.mjs`);
  return { src: labAsset(file), width: 1200, height: 630, alt: lesson[lang][0] };
}
const troubleshootingPath = lang => pagePath(lang, 'lab/troubleshooting/');
const lessonsPath = lang => pagePath(lang, 'circuits/');
const articlePath = (lang, slug) => `${lessonsPath(lang)}${slug}/`;
const privacyPath = lang => pagePath(lang, 'privacy/');
const tutorialPath = lang => pagePath(lang, 'tutorial/');
const coursesPath = lang => pagePath(lang, lang === 'id' ? 'kursus/' : 'courses/');
const radioCoursePath = lang => coursesPath(lang) + (lang === 'id' ? 'montir-radio/' : 'radio-repair/');
const speakerCoursePath = lang => coursesPath(lang) + (lang === 'id' ? 'montir-speaker/' : 'speaker-repair/');
const amplifierCoursePath = lang => coursesPath(lang) + (lang === 'id' ? 'montir-amplifier/' : 'amplifier-repair/');
const classABCoursePath = lang => amplifierCoursePath(lang) + (lang === 'id' ? 'kelas-ab/' : 'class-ab/');
const soundSystemCoursePath = lang => coursesPath(lang) + (lang === 'id' ? 'montir-sound-system/' : 'sound-system-repair/');
const courseCatalog = [
  { key: 'radio', path: radioCoursePath, copy: radioCourse, ids: radioModuleIds, examples: radioModuleExamples,
    assembly: { query: radioAssemblySearch, diagram: 'radio-mw-schematic.png', width: 1322, height: 556 } },
  { key: 'speaker', path: speakerCoursePath, copy: speakerCourse, ids: speakerModuleIds, examples: speakerModuleExamples,
    assembly: { query: speakerAssemblySearch, diagram: 'speaker-mono-schematic.png', width: 1360, height: 756 } },
  { key: 'amplifier', path: amplifierCoursePath, copy: amplifierCourse, ids: amplifierModuleIds, examples: amplifierModuleExamples,
    assembly: { query: amplifierAssemblySearch, diagram: 'amplifier-mono-schematic.png', width: 1440, height: 760 } },
  { key: 'class-ab', parent: 'amplifier', path: classABCoursePath, copy: classABCourse, ids: classABModuleIds, examples: classABModuleExamples,
    analyticsEvent: 'class_ab_lab_open', hasCourseMetadata: true,
    assembly: { query: classABAssemblySearch, diagram: 'class-ab-schematic.png', width: 1440, height: 820 } },
  { key: 'sound-system', path: soundSystemCoursePath, copy: soundSystemCourse, ids: soundSystemModuleIds, examples: soundSystemModuleExamples,
    analyticsEvent: 'sound_system_lab_open', hasCourseMetadata: true,
    assembly: { query: soundSystemAssemblySearch, diagram: 'sound-system-schematic.png', width: 1600, height: 816 } }
];
const ohmsLab = lang => `${labPath(lang)}?circuit=ohms-law`;
const other = lang => lang === 'id' ? 'en' : 'id';
const assetPath = file => resolve(output, file.replace(/^\//, ''));
const eh = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');

const copy = {
  en: {
    description: 'Simulate electronics in your browser. Build a two-transistor oscillator, measure amplifiers and power supplies, and run Arduino or ESP32 sketches.',
    jump: 'Skip to content', language: 'Indonesia', homeTitle: 'Learn electronics by building circuits', headline: 'Build the circuit. Then measure it.',
    homeText: 'An interactive electronics lab in your browser. Wire a 12 V circuit, change a resistor, or use a probe to see how the voltage, current, and power respond.',
    launch: 'Launch the lab', explore: 'Browse circuit articles', preview: 'Two multimeter probes across the Ohm’s law resistor in ECSchema read 12 V',
    practice: 'Start with a circuit', practiceText: 'Every example has a circuit you can run and an article with the calculations behind it.',
    articleIndex: 'Circuit articles', theory: 'How the circuit works', expected: 'Expected readings', try: 'Try it in the lab', component: 'Component',
    shareTitle: 'Share this link', shareLabel: 'Link to share', copy: 'Copy link', native: 'More sharing options', copied: 'Link copied.', copyFallback: 'Select the link and copy it manually.',
    privacy: 'Privacy', preference: 'Analytics preferences', privacyText: 'Circuit files and names stay in your browser unless you choose to export them. Your browser saves your circuits on this device and can clear them when you clear site data.',
    analyticsText: 'If you allow Analytics, Google Analytics measures page visits and clicks on selected links to guides and lab exercises. You can change your choice using the Analytics preferences button.',
    analyticsLink: 'How Google uses information from sites that use its services',
    collectionTitle: `${templates.length} Interactive Circuits`, shareCollection: 'Share collection',
    listDescription: 'Explore circuits from blinking LEDs to audio amplifiers. Change component values and measure voltage and current in your browser.'
  },
  id: {
    description: 'Simulasikan elektronika di browser. Rakit osilator dua transistor, ukur penguat dan catu daya, atau jalankan sketch Arduino dan ESP32.',
    jump: 'Lewati ke konten', language: 'English', homeTitle: 'Belajar elektronika dengan merakit rangkaian', headline: 'Rakit rangkaiannya. Lalu ukur hasilnya.',
    homeText: 'Lab elektronika interaktif di browser. Sambungkan baterai 12 V, ubah nilai resistor, atau gunakan probe untuk melihat perubahan tegangan, arus, dan daya.',
    launch: 'Buka lab', explore: 'Jelajahi artikel rangkaian', preview: 'Dua probe multimeter pada resistor Hukum Ohm di ECSchema membaca 12 V',
    practice: 'Mulai dari satu rangkaian', practiceText: 'Setiap contoh bisa dijalankan di lab dan dilengkapi artikel yang menjelaskan perhitungannya.',
    articleIndex: 'Artikel rangkaian', theory: 'Cara kerja rangkaian', expected: 'Hasil pengukuran yang diharapkan', try: 'Coba di lab', component: 'Komponen',
    shareTitle: 'Bagikan tautan ini', shareLabel: 'Tautan untuk dibagikan', copy: 'Salin tautan', native: 'Opsi berbagi lainnya', copied: 'Tautan disalin.', copyFallback: 'Pilih lalu salin tautan secara manual.',
    privacy: 'Privasi', preference: 'Preferensi Analytics', privacyText: 'File dan nama rangkaian tersimpan di browser kecuali Anda memilih untuk mengekspornya. Rangkaian disimpan di perangkat ini dan dapat terhapus saat Anda menghapus data situs.',
    analyticsText: 'Jika Anda mengizinkan Analytics, Google Analytics mengukur kunjungan halaman dan klik pada tautan tertentu ke panduan dan latihan lab. Anda bisa mengubah pilihan lewat tombol Preferensi Analytics.',
    analyticsLink: 'Cara Google menggunakan informasi dari situs yang menggunakan layanannya',
    collectionTitle: `${templates.length} Rangkaian Interaktif`, shareCollection: 'Bagikan koleksi',
    listDescription: 'Coba berbagai rangkaian, dari LED berkedip hingga penguat audio. Ubah nilai komponen, lalu ukur tegangan dan arus langsung di browser.'
  }
};

const symbolPaths = {
  battery: 'M1 13h9m0-8v16m5-13v10m0-5h8', resistor: 'M1 13h4l2-4 3 8 3-8 3 8 3-4h4',
  switch: 'M1 13h6m2-1 8-6m0 7h6', ground: 'M12 3v12m-8 0h16m-12 3h8m-6 3h4',
  diode: 'M1 13h5m0-6 10 6-10 6zm10-6v12m0-6h7', zener: 'M1 13h5m0-6 10 6-10 6zm10-6v12m0-6h7M16 7l3-3m-3 15-3 3',
  led: 'M1 15h5m0-5 10 5-10 5zm10-5v10m0-5h7M13 8l5-5m-3 0h3v3m0 3 5-5m-3 0h3v3',
  npn: 'M2 12h7m0-7v14m0-10 8-6h4m-12 12 8 6h4m-7-4 1 4-4-1', pnp: 'M2 12h7m0-7v14m0-10 8-6h4m-12 12 8 6h4m-10-14-1 2 4 1',
  capacitor: 'M1 13h8m6 0h8M9 5v16m6-16v16', changeover: 'M1 6h7m-7 12h7m15-6h-6L8 6',
  inductor: 'M1 14h3a4 6 0 0 1 8 0a4 6 0 0 1 8 0h3',
  mosfet: 'M1 12h7M8 5v14m4-16v5m0 2v4m0 2v5m0-15h8V1m-8 17h8v5',
  relay: 'M4 1v5a3 2 0 0 1 0 4a3 2 0 0 1 0 4a3 2 0 0 1 0 4v5M16 1v6l5 8v8m-9 0v-8',
  generator: 'M1 12h4m14 0h4M5 12a7 7 0 1 0 14 0 7 7 0 1 0-14 0m3 0c2-6 5 6 8 0',
  opamp: 'M1 8h5m-5 9h5M6 4l14 8.5L6 21zm14 8.5h3M8 8h3m-1.5-1.5v3m-1.5 7.5h3',
  regulator: 'M1 10h4m14 0h4M5 5h14v10H5zm7 10v8m-4-13h8',
  'solar-panel': 'M3 7h18v12H3zm6 0v12m6-12v12M3 13h18',
  'solar-charger': 'M0 11h4m16 0h4M4 5h16v12H4zm8 12v6M11 7l-2 5h5l-2 3',
  rechargeable: 'M1 12h8m6 0h8m-14-7v14m6-12v10m-7 4q4 3 8 0',
  timer555: 'M6 3h12v19H6zm-5 3h5m-5 4h5m-5 4h5m-5 4h5m12-12h5m-5 4h5m-5 4h5m-5 4h5M9 15v-5h5v5',
  uno: 'M6 3h12v19H6zm-4 4h4m-4 5h4m-4 5h4m12-10h4m-4 5h4m-4 5h4m-13-4v-2h6v4',
  esp32: 'M6 3h12v19H6zm-4 4h4m-4 5h4m-4 5h4m12-10h4m-4 5h4m-4 5h4m-13-2h6m-6-4h6',
  not: 'M1 12h4M5 5l12 7-12 7zm12 7a2 2 0 1 0 4 0 2 2 0 1 0-4 0m4 0h2',
  and: 'M1 8h4m-4 8h4M5 4h7a8 8 0 0 1 0 16H5zm15 8h3',
  nand: 'M1 8h4m-4 8h4M5 5h6a7 7 0 0 1 0 14H5zm13 7a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
  or: 'M1 8h5m-5 8h5M5 4q6 8 0 16 10 0 15-8Q15 4 5 4m15 8h3',
  nor: 'M1 8h5m-5 8h5M5 5q6 7 0 14 8 0 13-7Q13 5 5 5m13 7a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
  xor: 'M1 8h4m-4 8h4M3 4q6 8 0 16M7 4q6 8 0 16 8 0 13-8Q15 4 7 4m13 8h3',
  wire: 'M3 7h9v12h9', voltprobe: 'M7 20V7h10m-5-4v8m4 8h6'
};

const labButton = (action, label, css = '') => `<button class="lab-button ${css}" data-action="${action}" type="button">${eh(label)}</button>`;
const toolButton = (action, label, icon, accessibleLabel = null, shortLabel = null) => `<button class="${icon ? 'tool' : 'lab-button'}" data-tool="${action}" aria-pressed="false"${accessibleLabel ? ` aria-label="${eh(accessibleLabel)}"` : ''} type="button">${icon ? `<svg viewBox="0 0 24 25" aria-hidden="true"><path d="${symbolPaths[icon]}"/></svg>` : ''}<span${shortLabel ? ' class="tool-label-full"' : ''}>${eh(label)}</span>${shortLabel ? `<span class="tool-label-short" aria-hidden="true">${eh(shortLabel)}</span>` : ''}</button>`;
const callToAction = (href, label, css = '') => `<a class="lab-link ${css}" href="${eh(href)}">${eh(label)}</a>`;
const shareButton = (url, label, title) => `<button class="lab-button" type="button" data-share="${eh(url)}" data-title="${eh(title)}">${eh(label)}</button>`;
function exampleShareButton(lang, lesson, solarArticle = false) {
  const [title, description] = lesson[lang];
  const { src } = exampleImage(lang, lesson);
  return `<button class="lab-button" type="button" data-share="${examplePath(lang, lesson.slug)}" data-title="${eh(title)}" data-share-description="${eh(description)}" data-share-image="${eh(src)}"${solarArticle ? ' data-share-solar' : ''}>${eh(strings[lang].share)}</button>`;
}
const dialogClose = label => `<form method="dialog"><button class="lab-button dialog-close">${eh(label)}</button></form>`;
const scriptTag = file => `<script type="module" src="${labAsset(file)}"></script>`;
const alternateEntries = (lang, path) => ['en', 'id'].map(locale => ({ locale, url: origin + path(locale) })).concat({ locale: 'x-default', url: origin + path('en') });
const searchCopy = {
  id: { button: 'Cari', title: 'Cari di ECSchema', input: 'Kata kunci', placeholder: 'Cari kursus, rangkaian, panduan…' },
  en: { button: 'Search', title: 'Search ECSchema', input: 'Search terms', placeholder: 'Search courses, circuits, guides…' }
};

const searchIcon = '<span class="site-search-icon" aria-hidden="true"></span>';
const searchTrigger = lang => `<button class="lab-button site-search-trigger" type="button" aria-label="${eh(searchCopy[lang].title)}" aria-haspopup="dialog" aria-controls="site-search">${searchIcon}<span>${eh(searchCopy[lang].button)}</span></button>`;

function searchResults(suffix) {
  return `<p class="site-search-status" role="status" aria-live="polite"></p>
  <button class="lab-button site-search-retry" type="button" hidden></button>
  <ul class="site-search-results" id="site-search-results${suffix}"></ul>`;
}

function headerSearch(lang) {
  const s = searchCopy[lang];
  return `<div class="site-header-search">
  <form class="site-search-form" role="search" aria-label="${eh(s.title)}">
    <input class="site-search-query" type="search" id="site-header-query" aria-controls="site-search-results-header" aria-label="${eh(s.title)}" maxlength="120" autocomplete="off" enterkeyhint="search" placeholder="${eh(s.title)}">
    <button class="lab-button site-search-submit" type="submit">${searchIcon}<span>${eh(s.button)}</span></button>
  </form>
  <div class="site-search-panel" hidden>${searchResults('-header')}</div>
</div>`;
}

function searchDialog(lang) {
  const s = searchCopy[lang];
  return `<dialog class="lab-dialog site-search-dialog" id="site-search" aria-labelledby="site-search-title">
  <div class="site-search-heading"><h2 id="site-search-title">${eh(s.title)}</h2>${dialogClose(strings[lang].close)}</div>
  <form class="site-search-form" id="site-search-form" role="search" aria-labelledby="site-search-title">
    <label for="site-search-query">${eh(s.input)}</label>
    <input class="site-search-query" type="search" id="site-search-query" aria-controls="site-search-results" maxlength="120" autocomplete="off" enterkeyhint="search" placeholder="${eh(s.placeholder)}" autofocus>
  </form>
  ${searchResults('')}
</dialog>`;
}

function shareDialog(lang) {
  const c = copy[lang];
  return `<dialog class="lab-dialog" id="share-dialog" aria-labelledby="share-title">
  ${dialogClose(strings[lang].close)}<h2 id="share-title">${eh(c.shareTitle)}</h2>
  <figure id="share-preview" hidden>
    <img width="1200" height="630" alt="">
    <figcaption><strong></strong><span></span></figcaption>
  </figure>
  <label for="share-url">${eh(c.shareLabel)}</label><input id="share-url" type="url" readonly>
  <div class="detail-actions">
    <a class="lab-link prominent" data-whatsapp target="_blank" rel="noopener noreferrer" hidden>
      <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
        <path fill="none" stroke="currentColor" stroke-width="1.8" d="M3.5 17.1a10 10 0 1 1 3.7 3.6L2 22z"/>
        <path d="M8.3 6.5c.5 0 .8 0 1 .5l1.1 2.5c.2.4-.1.8-.5 1.2l-.6.7a8 8 0 0 0 3.9 3.5l1.1-1.4c.3-.4.6-.4 1-.2l2.5 1.2c.5.3.3 1.4-.1 2.1-.6.9-1.9 1.4-3.2 1.1-3.9-.9-7.6-4.6-8.2-7.7-.3-1.6.9-3.5 2-3.5Z"/>
      </svg>WhatsApp
    </a>
    <button class="lab-button prominent" type="button" data-copy data-success="${eh(c.copied)}" data-fallback="${eh(c.copyFallback)}">${eh(c.copy)}</button>
    <button class="lab-button" type="button" data-native hidden>${eh(c.native)}</button>
  </div>
  <p role="status"></p>
</dialog>`;
}

function shell({ lang, path, title, description, content, bodyClass = 'lesson-page', module, current, noindex = false, shareImage, structuredData }) {
  const c = copy[lang];
  const t = strings[lang];
  const canonical = origin + path(lang);
  const alternates = alternateEntries(lang, path).map(({ locale, url }) => `<link rel="alternate" hreflang="${locale}" href="${url}">`).join('\n');
  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1${current === 'lab' ? ', interactive-widget=resizes-content' : ''}">
<title>${eh(title)} | ECSchema</title><meta name="description" content="${eh(description)}">
<link rel="canonical" href="${canonical}">
${alternates}
${noindex ? '<meta name="robots" content="noindex,follow">' : ''}
<meta property="og:type" content="${current === 'article' || current === 'course' ? 'article' : 'website'}"><meta property="og:site_name" content="ECSchema">
<meta property="og:title" content="${eh(title)}"><meta property="og:description" content="${eh(description)}"><meta property="og:url" content="${canonical}"><meta property="og:locale" content="${lang === 'id' ? 'id_ID' : 'en_US'}">
${shareImage ? `<meta property="og:image" content="${eh(origin + shareImage.src)}"><meta property="og:image:width" content="${shareImage.width}"><meta property="og:image:height" content="${shareImage.height}"><meta property="og:image:alt" content="${eh(shareImage.alt)}">` : ''}
${structuredData ? `<script type="application/ld+json">${JSON.stringify(structuredData).replaceAll('<', '\\u003c')}</script>` : ''}
<meta name="theme-color" content="#f0f5f5"><link rel="icon" type="image/svg+xml" href="/favicon.svg">
<link rel="stylesheet" href="${labAsset('base.css')}"><link rel="stylesheet" href="${labAsset('lab.css')}">
<link rel="stylesheet" href="${labAsset('site-search.css')}">
${current === 'lab' ? `<link rel="stylesheet" href="${labAsset('workspace.css')}"><link rel="stylesheet" href="${labAsset('analysis.css')}">` : ''}
${current === 'courses' || current === 'course' ? `<link rel="stylesheet" href="${labAsset('courses.css')}">` : ''}
<script defer src="${labAsset('analytics.js')}"></script>
</head>
<body class="${bodyClass}">
<a class="skip-link" href="#main-content">${eh(c.jump)}</a>
${current === 'lab' ? '' : `<header class="lab-nav">
  <a class="brand" href="${pagePath(lang)}"><span>EC</span>Schema</a>
  <button type="button" class="lab-button site-menu-toggle" aria-controls="site-navigation" aria-expanded="false" aria-label="${lang === 'id' ? 'Menu utama' : 'Main menu'}"><span class="site-menu-icon" aria-hidden="true"></span></button>
  <nav class="lab-nav-links" id="site-navigation" aria-label="${lang === 'id' ? 'Navigasi utama' : 'Main navigation'}">
    <a href="${labPath(lang)}">${eh(t.lab)}</a>
    <a href="${lessonsPath(lang)}"${current === 'articles' ? ' aria-current="page"' : ''}>${eh(t.circuits)}</a>
    <a href="${coursesPath(lang)}"${current === 'courses' ? ' aria-current="page"' : ''}>${eh(radioCourse[lang].menu)}</a>
    <a href="${path(other(lang))}" id="language-link" hreflang="${other(lang)}" lang="${other(lang)}">${eh(c.language)}</a>
  </nav>
  ${headerSearch(lang)}
</header>`}
${content}
${current === 'lab' ? '' : `<footer class="lab-footer"><a class="brand" href="${pagePath(lang)}"><span>EC</span>Schema</a><a href="${privacyPath(lang)}">${eh(c.privacy)}</a><button data-analytics-preferences type="button">${eh(c.preference)}</button></footer>`}
${searchDialog(lang)}
${current === 'lab' ? '' : scriptTag('site-menu.mjs')}
${scriptTag('site-search.mjs')}
${module ? scriptTag(module) : ''}
${current === 'home' || current === 'lab' ? scriptTag('example-shelf.mjs') : ''}
</body>
</html>
`;
}

function exampleCards(lang, inLab) {
  const t = strings[lang];
  return [...templates.filter(lesson => lesson.featured).reverse(), ...templates.filter(lesson => !lesson.featured)].map(lesson => {
    const [title, description] = lesson[lang];
    const url = examplePath(lang, lesson.slug);
    const use = inLab ? `<button class="lab-button" type="button" data-example="${lesson.slug}" aria-pressed="false">${eh(t.pick)}</button>` : callToAction(url, copy[lang].try);
    const family = boardTypes.includes(lesson.type) || /^(arduino|esp32)-/.test(lesson.slug) ? 'micro' : lesson.instrument ? 'scope' : lesson.transient ? 'transient' : 'dc';
    return `<article class="example-card${lesson.featured ? ' featured-example' : ''}" data-example-card="${lesson.slug}"${inLab ? ` data-example-family="${family}"` : ''}><h3>${eh(title)}</h3><p>${eh(description)}</p><div class="detail-actions">${use} ${exampleShareButton(lang, lesson)} <a href="${articlePath(lang, lesson.slug)}">${eh(t.article)}</a></div></article>`;
  }).join('\n');
}

function exampleShelf({ lang, id, title, description, cards, className = '', filters = '' }) {
  const previous = lang === 'id' ? 'Kartu sebelumnya' : 'Previous cards';
  const next = lang === 'id' ? 'Kartu berikutnya' : 'Next cards';
  return `<section class="example-shelf${className ? ` ${className}` : ''}" id="${id}" aria-labelledby="${id}-heading" data-example-shelf>
    <div class="example-shelf-heading">
      <h2 id="${id}-heading">${eh(title)}</h2>
      <div class="example-shelf-arrows" hidden>
        <button class="lab-button" type="button" data-shelf-move="-1" aria-controls="${id}-items" aria-label="${previous}"><span aria-hidden="true">←</span></button>
        <button class="lab-button" type="button" data-shelf-move="1" aria-controls="${id}-items" aria-label="${next}"><span aria-hidden="true">→</span></button>
      </div>
    </div>
    ${description ? `<p class="example-shelf-intro">${eh(description)}</p>` : ''}
    ${filters ? filters + '\n    ' : ''}<div class="example-shelf-items" id="${id}-items" role="region" aria-labelledby="${id}-heading" tabindex="0">${cards}</div>
  </section>`;
}

function home(lang) {
  const c = copy[lang];
  const guide = tutorial[lang];
  return shell({ lang, path: pagePath, title: c.homeTitle, description: c.description, module: 'share.mjs', current: 'home', content: `
<main id="main-content">
  <section class="home-lab" aria-labelledby="home-headline">
    <div><h1 id="home-headline">${eh(c.headline)}</h1><p>${eh(c.homeText)}</p><div class="detail-actions">${callToAction(labPath(lang), c.launch, 'prominent')} ${callToAction(lessonsPath(lang), c.explore)}</div></div>
    <picture class="home-lab-preview">
      <source media="(max-width: 670px)" srcset="${labAsset(`home-${lang}-phone.webp`)}" width="390" height="700">
      <img src="${labAsset(`home-${lang}-desktop.webp`)}" alt="${eh(c.preview)}" width="1280" height="720" fetchpriority="high" decoding="async">
    </picture>
  </section>
  <section class="tutorial-promo" aria-labelledby="tutorial-promo-title">
    <div><h2 id="tutorial-promo-title">${eh(guide.promoTitle)}</h2><p>${eh(guide.promoText)}</p>
      <a class="lab-link prominent" href="${tutorialPath(lang)}" data-analytics-event="tutorial_promo_click">${eh(guide.promoLink)}</a></div>
    ${screenshot(tutorialShot(lang, 'meter'), '')}
  </section>
  ${exampleShelf({ lang, id: 'home-examples', title: c.practice, description: c.practiceText, cards: exampleCards(lang, false), className: 'lab-main home-examples' })}
</main>
${shareDialog(lang)}` });
}

function lab(lang, { troubleshooting = false, lesson } = {}) {
  const t = strings[lang];
  const w = workspaceStrings[lang];
  const c = copy[lang];
  const m = meterStrings[lang];
  const s = missionStrings[lang];
  const tr = transientStrings[lang];
  const mg = magneticStrings[lang];
  const ic = icStrings[lang];
  const micro = sketchStrings[lang];
  const bjt = transistorStrings[lang];
  const app = lang === 'id' ? {
    file: 'File', edit: 'Edit', view: 'Tampilan', simulation: 'Simulasi', help: 'Bantuan', explorer: 'Explorer', myCircuits: 'Rangkaian Saya',
    properties: 'Properti', select: 'Pilih', more: 'Lainnya', diagnostics: 'Diagnostik', saveAs: 'Simpan sebagai', shortcut: 'Pintasan keyboard',
    sketch: 'Sketch / Serial', output: 'Hasil', close: 'Ciutkan panel', measure: 'Ukur', add: 'Komponen', adjust: 'Atur', pause: 'Jeda',
    newFile: 'Baru', editor: 'Perintah editor', noOutput: 'Tidak ada output tambahan untuk rangkaian ini.', pan: 'Geser', fit: 'Paskan',
    examplesHint: 'Cari dan buka contoh bawaan.', savedHint: 'Buka rangkaian yang tersimpan di browser ini.'
  } : {
    file: 'File', edit: 'Edit', view: 'View', simulation: 'Simulation', help: 'Help', explorer: 'Explorer', myCircuits: 'My Circuits',
    properties: 'Properties', select: 'Select', more: 'More', diagnostics: 'Diagnostics', saveAs: 'Save as', shortcut: 'Keyboard shortcuts',
    sketch: 'Sketch / Serial', output: 'Results', close: 'Collapse panel', measure: 'Measure', add: 'Parts', adjust: 'Settings', pause: 'Pause',
    newFile: 'New', editor: 'Editor commands', noOutput: 'There is no additional output for this circuit.', pan: 'Pan', fit: 'Fit',
    examplesHint: 'Find and open a built-in example.', savedHint: 'Open circuits saved in this browser.'
  };
  const controls = (items) => items.map(([action, label, css]) => labButton(action, label, css)).join('');
  const history = (action, label, icon) => `<button type="button" class="lab-button history-button" data-action="${action}" aria-label="${eh(label)}" title="${eh(label)}"><span class="wide-label">${eh(label)}</span><span class="compact-label" aria-hidden="true">${icon}</span></button>`;
  const ux = labExperience[lang];
  const panelToggle = (panel, label, expanded = true, short = label) => `<button class="lab-button workspace-toggle" type="button" data-workspace-toggle="${panel}" aria-controls="workspace-${panel}" aria-expanded="${expanded}"${short === label ? '' : ` aria-label="${eh(label)}"`}>
    ${short === label ? eh(label) : `<span class="workspace-panel-long">${eh(label)}</span><span class="workspace-panel-short">${eh(short)}</span>`}</button>`;
  const run = controls([['start', t.start, 'prominent'], ['stop', troubleshooting ? t.stop : app.pause, troubleshooting ? '' : 'prominent']]);
  const responsiveLabel = (full, short) => `<span class="app-wide-label">${eh(full)}</span><span class="app-short-label" aria-hidden="true">${eh(short)}</span>`;
  const canvasTools = troubleshooting
    ? `${toolButton('pan', t.pan)} ${controls([['enlarge', '+'], ['shrink', '−'], ['fit', t.fit]]).replace('data-action="enlarge"', `data-action="enlarge" aria-label="${eh(t.zoomIn)}"`).replace('data-action="shrink"', `data-action="shrink" aria-label="${eh(t.zoomOut)}"`)}`
    : `<button class="lab-button" data-tool="pan" aria-label="${eh(t.pan)}" aria-pressed="false" type="button">${responsiveLabel(t.pan, app.pan)}</button>
      <button class="lab-button" data-action="enlarge" aria-label="${eh(t.zoomIn)}" type="button">+</button><button class="lab-button" data-action="shrink" aria-label="${eh(t.zoomOut)}" type="button">−</button>
      <button class="lab-button" data-action="fit" aria-label="${eh(t.fit)}" type="button">${responsiveLabel(t.fit, app.fit)}</button>`;
  const command = (action, label, key = '') => `<button class="lab-button" type="button" data-app-command="${action}">${eh(label)}${key ? ` <kbd>${eh(key)}</kbd>` : ''}</button>`;
  const panelLink = (panel, label) => `<button class="lab-button" type="button" data-app-panel="${panel}">${eh(label)}</button>`;
  const menu = (label, items, css = '') => `<details class="app-menu ${css}"><summary>${eh(label)}</summary><div class="app-flyout">${items.join('')}</div></details>`;
  const deck = (key, label) => `<button class="lab-button" type="button" data-workspace-deck="${key}" aria-expanded="false" aria-controls="deck-${key}">${eh(label)}</button>`;
  const helpItems = [
    callToAction(tutorialPath(lang), tutorial[lang].navLink), callToAction(troubleshootingPath(lang), s.title),
    callToAction(lessonsPath(lang), t.circuits), panelLink('exercises', meterStrings[lang].practice), panelLink('shortcuts', app.shortcut),
    `<a class="lab-link" href="${labPath(other(lang))}" id="language-link" hreflang="${other(lang)}" lang="${other(lang)}">${eh(c.language)}</a>`,
    callToAction(privacyPath(lang), c.privacy), `<button class="lab-button site-search-trigger" type="button" aria-haspopup="dialog" aria-controls="site-search">${eh(searchCopy[lang].title)}</button>`, `<button class="lab-button" data-analytics-preferences type="button">${eh(c.preference)}</button>`
  ];
  const viewItems = [panelLink('parts', t.parts), panelLink('inspector', app.properties), command('fit', t.fit), panelLink('fullscreen', w.fullscreen)];
  const simulationTools = `<div class="transient-controls" id="transient-controls" aria-label="${eh(tr.controls)}" hidden>
      <label>${eh(tr.time)} <output id="transient-clock" class="transient-clock" aria-live="off">0 s</output></label>
      <div class="tool-group" id="transient-switch-controls" role="group" aria-label="${eh(tr.switchPosition)}" hidden>
        <span id="transient-switch-id"></span>${controls([['charge', tr.charge], ['discharge', tr.discharge]])}
      </div>
    </div><div class="transient-controls" id="gate-controls" role="group" aria-label="${eh(mg.gateControls)}" hidden>
      <span>${eh(mg.gateControls)}</span><div class="tool-group">${controls([['gate-on', mg.gateOn], ['gate-off', mg.gateOff]])}</div>
    </div><div class="transient-controls" id="ic-controls" role="group" aria-label="${eh(ic.controls)}" hidden>
      <span id="ic-control-label"></span><div class="tool-group">${controls([['ic-first', ''], ['ic-second', '']])}</div>
    </div><div class="transient-controls" id="micro-controls" role="group" aria-label="${eh(micro.open)}" hidden>
      <span>${eh(micro.open)}</span><div class="tool-group">${controls([['micro-press', micro.press], ['micro-release', micro.release]])}</div>
    </div><div class="transient-controls" id="bjt-controls" role="group" aria-label="${eh(bjt.controls)}" hidden>
      <span id="bjt-control-label"></span><div class="tool-group">${controls([['bjt-first', ''], ['bjt-second', ''], ['bjt-release', '']])}</div>
      <output id="bjt-logic-values"></output>
    </div>`;
  // A shared URL serves the working editor and its metadata in the very first response.
  const path = lesson ? locale => examplePath(locale, lesson.slug) : troubleshooting ? troubleshootingPath : labPath;
  const [title, description] = lesson ? lesson[lang] : troubleshooting ? [s.title, s.intro] : [t.app, c.description];
  return shell({ lang, path, title, description, shareImage: lesson && exampleImage(lang, lesson),
    bodyClass: `lab-page ${troubleshooting ? 'mission-page' : 'workbench-page'}`, module: 'lab.mjs', current: troubleshooting ? 'troubleshooting' : 'lab', content: `
<main class="lab-main" id="lab"${troubleshooting ? ' data-troubleshooting' : ''}${lesson ? ` data-circuit="${eh(lesson.slug)}"` : ''}>
  ${troubleshooting ? `<div class="lab-intro" id="main-content"><h1>${eh(s.title)}</h1><div class="lab-intro-links"><p>${eh(s.intro)}</p>${callToAction(labPath(lang), s.freeLab)}</div></div>` : ''}
  ${troubleshooting ? missionCatalog(lang) : ''}
  <section id="workbench" aria-label="${eh(troubleshooting ? s.title : t.app)}"${troubleshooting ? ' hidden' : ' data-workspace'}>
    ${troubleshooting ? missionBrief(s) : ''}
    ${troubleshooting ? `<div class="lab-toolbar" role="group" aria-label="${eh(t.app)}">
      <div class="tool-group">${missionButton('power', s.disconnect)}${missionButton('feed', s.breakFeed)}${missionButton('switch', s.openSwitch, 'hidden')}${missionButton('isolate', s.isolate, 'hidden')}</div>
      <div class="tool-group">${run}${labButton('reset', t.reset)}</div>
    </div>` : `<div class="app-titlebar">
      <a class="brand app-brand" href="${pagePath(lang)}" aria-label="ECSchema">EC<span>Schema</span></a>
      <h1 id="main-content">${eh(t.app)}</h1>
      <button type="button" class="lab-button app-phone-file" data-app-panel="files">${eh(app.file)}</button>
      <span id="app-document" class="app-document"></span>
      ${searchTrigger(lang)}
      <div class="tool-group workspace-run">${run}</div>
    </div>
    <nav class="app-menubar" aria-label="${eh(app.editor)}">
      ${menu(app.file, [panelLink('new', app.newFile), panelLink('files', t.open), panelLink('examples', t.circuits), command('save', t.save, 'Ctrl+S'), command('save-as', app.saveAs), command('import', t.import), command('export', t.export)])}
      ${menu(app.edit, [command('undo', t.undo, 'Ctrl+Z'), command('redo', t.redo, 'Ctrl+Y'), command('cancel-tool', ux.cancelTool, 'Esc'), command('delete-selected', t.remove, 'Del')])}
      ${menu(app.view, viewItems)}
      ${menu(app.simulation, [command('start', t.start), command('stop', t.stop), command('step', tr.step), command('reset', t.reset), panelLink('controls', w.controls)])}
      ${menu(app.help, helpItems)}
    </nav>
    <div hidden>${controls([['try-ohms', ux.tryOhm], ['entry-new', t.new], ['resume-draft', ux.resume], ['new', app.newFile], ['open', t.open], ['save', t.save], ['save-as', app.saveAs]])}</div>
    <div class="workspace-ribbon" role="group" aria-label="${eh(app.editor)}">
      <div class="app-tools">
        ${labButton('select', app.select)}${toolButton('wire', t.wire)}${panelToggle('parts', t.parts, true, ux.parts)}${panelToggle('instruments', app.measure, false)}<button class="lab-button" type="button" data-scope-open aria-controls="deck-scope" aria-expanded="false">${eh(scopeStrings[lang].title)}</button>
        ${labButton('analysis',lang==='id'?'Analisis':'Analysis')}
      </div>
      <div class="app-tools">${history('undo', t.undo, '↶')}${history('redo', t.redo, '↷')}</div>
      <div hidden>${panelToggle('controls', w.controls, false)}${panelToggle('explorer', app.explorer, false)}${labButton('step', tr.step).replace('type="button"', 'type="button" hidden')}${labButton('reset', t.reset)}</div>
      ${menu(app.more, [panelLink('files', t.open), command('save', t.save), panelLink('explorer', app.explorer), panelLink('controls', w.controls), command('step', tr.step), command('reset', t.reset)], 'app-overflow')}
      <button class="lab-button workspace-fullscreen" type="button" data-workspace-fullscreen aria-pressed="false"><span data-fullscreen-label>${eh(w.fullscreen)}</span><span data-fullscreen-label hidden>${eh(w.exitFullscreen)}</span></button>
    </div>`}
    ${troubleshooting ? `<div class="mission-setup"><p id="mission-setup-status" role="status"></p><p id="mission-setup-help">${eh(s.feedHint)}</p></div>` : ''}
    ${troubleshooting ? '' : '<div class="workspace-area">'}
    <div class="lab-layout">
      ${troubleshooting ? '' : `<div class="workspace-left">
        <div class="app-side-tabs" role="group" aria-label="${eh(w.panels)}">
          <button class="lab-button" data-app-tab="explorer" type="button" aria-controls="workspace-explorer" aria-pressed="false">${eh(app.explorer)}</button>
          <button class="lab-button" data-app-tab="parts" type="button" aria-controls="workspace-parts" aria-pressed="true">${eh(t.parts)}</button>
        </div>
        <section class="workspace-pane app-explorer" id="workspace-explorer" aria-label="${eh(app.explorer)}" hidden>
          <div class="workspace-scroll">
            ${panelToggle('practice', t.circuits, false)}<p>${eh(app.examplesHint)}</p>
            ${panelLink('files', app.myCircuits)}<p>${eh(app.savedHint)}</p>
            ${command('resume-draft', ux.resume).replace(' data-app-command', ' hidden data-app-command')}
          </div>
        </section>
        <section class="workspace-pane workspace-controls" id="workspace-controls" aria-labelledby="workspace-controls-heading">
          <h2 id="workspace-controls-heading">${eh(w.controls)}</h2>
          <div class="workspace-scroll" tabindex="0" role="group" aria-labelledby="workspace-controls-heading">
            ${simulationTools}
          </div>
        </section>
        <section class="workspace-pane toolbox" id="workspace-parts" aria-labelledby="parts-heading">
          <h2 id="parts-heading">${eh(t.parts)}</h2><div class="workspace-scroll" tabindex="0" role="group" aria-labelledby="parts-heading"><label class="visually-hidden" for="parts-query">${eh(ux.findParts)}</label><input class="workspace-search" id="parts-query" type="search" autocomplete="off" placeholder="${eh(ux.findParts)}"><p id="parts-empty" role="status" hidden>${eh(ux.noParts)}</p><div class="tool-grid">
          ${['wire', 'battery', 'resistor', 'ground', 'capacitor', 'inductor', 'switch', 'changeover', 'relay', 'diode', 'zener', 'led', 'npn', 'pnp', 'mosfet', 'generator', ...integratedTypes, ...boardTypes, ...solarTypes, 'voltprobe'].map(key => toolButton(key === 'voltprobe' ? 'probe-p' : key, t[key], key)).join('')}
        </div></div></section>
      </div>`}${troubleshooting ? '' : `
      <div class="scope-view-switch" role="group" aria-label="${eh(scopeStrings[lang].workspace)}" hidden>
        <button class="lab-button" type="button" data-scope-view="schematic" aria-controls="workspace-schematic" aria-pressed="true">${eh(scopeStrings[lang].schematic)}</button>
        <button class="lab-button" type="button" data-scope-view="graph" aria-controls="desktop-scope-view" aria-pressed="false">${eh(scopeStrings[lang].title)}</button>
      </div>`}
      <section class="canvas-panel"${troubleshooting ? '' : ' id="workspace-schematic"'} aria-labelledby="circuit-name">
        <div class="canvas-header"><div class="workspace-circuit"><h2 id="circuit-name">${eh((lesson ?? templates[0])[lang][0])}</h2>${troubleshooting ? '' : panelToggle('inspector', app.properties, false)}</div><div class="tool-group">${troubleshooting ? '' : `<button class="lab-button" type="button" data-workspace-guide aria-controls="workspace-lesson-notes" aria-expanded="false" hidden>${eh(w.guide)}</button>`}${canvasTools}</div></div>
        ${troubleshooting ? meterPanel(lang, true) : `<div class="workspace-canvas-info"><p id="workspace-lesson-notes" hidden></p><div id="meter-canvas-reading">${meterSummary(m)}</div>
          <div id="ohms-reading" class="workspace-reading" hidden><output aria-live="polite"></output><button class="lab-button" data-workspace-measure type="button">${eh(ux.measure)}</button></div>
          <div id="solar-summary" class="workspace-reading solar-summary" hidden><span data-solar-status role="status"></span><strong data-solar-summary-soc></strong><button class="lab-button" data-app-panel="output" type="button">${eh(solarStrings[lang].results)}</button></div>
          <div class="workspace-cue"><span id="canvas-instruction" aria-live="polite"></span>${labButton('cancel-tool', ux.cancelTool).replace('type="button"', 'type="button" hidden')}${labButton('delete-selected', `${t.remove} ${t.wire.toLowerCase()}`).replace('type="button"', 'type="button" hidden')}</div></div>`}
        <div class="board-shell"><svg id="schematic" role="group"${troubleshooting ? '' : ' tabindex="-1"'} aria-labelledby="circuit-name" aria-describedby="canvas-instruction" xmlns="http://www.w3.org/2000/svg"></svg><p id="blank-board" hidden>${eh(troubleshooting ? t.empty : ux.firstPart)}</p>
          ${troubleshooting ? '' : `<div id="app-context" class="app-context" popover aria-label="${eh(app.edit)}"><button class="lab-button" type="button" data-context="inspect">${eh(app.properties)}</button><button class="lab-button" type="button" data-context="move">${lang === 'id' ? 'Pindahkan' : 'Move'}</button>${command('delete-selected', t.remove, 'Del')}</div>`}</div>
        <div class="canvas-footer">${troubleshooting ? `<span id="canvas-instruction" aria-live="polite">${eh(s.boardHelp)}</span>` : `<label class="canvas-keys"><input id="current-toggle" type="checkbox">${eh(t.showCurrent)}</label>`}</div>
      </section>${troubleshooting ? '' : `
      <div class="scope-divider" data-scope-divider role="separator" aria-orientation="horizontal" aria-controls="workspace-schematic" aria-label="${eh(scopeStrings[lang].splitter)}" tabindex="0" hidden></div>
      <div id="desktop-scope-view" hidden></div>
      <div class="workspace-right" hidden>
        <div class="app-side-tabs app-right-tabs" role="group" aria-label="${eh(w.panels)}">
          <button class="lab-button" data-right-tab="instruments" type="button" aria-controls="workspace-instruments" aria-pressed="false">${eh(m.title)}</button>
          <button class="lab-button" data-right-tab="inspector" type="button" aria-controls="workspace-inspector" aria-pressed="false">${eh(app.properties)}</button>
          <button class="lab-button workspace-right-close" type="button" data-right-close aria-label="${eh(app.close)}">×</button>
        </div>
        <section id="workspace-instruments" aria-label="${eh(m.title)}" hidden><div id="meter-panel-reading"></div><button class="lab-button" type="button" data-scope-adjust-meter aria-controls="meter-panel" aria-expanded="false" hidden>${eh(app.adjust)}</button>${meterPanel(lang, false)}</section>
        <div class="workspace-meter-fold" hidden><span id="meter-fold-status"></span><button class="lab-button" type="button" data-meter-adjust aria-controls="workspace-instruments" aria-expanded="false">${eh(app.adjust)}</button></div>`}
      <aside class="lab-panel inspector"${troubleshooting ? '' : ' id="workspace-inspector" tabindex="0" hidden'} aria-labelledby="inspector-heading">
        <section><div class="workspace-inspector-heading"><h2 id="inspector-heading">${eh(troubleshooting ? s.partLabel : app.properties)}</h2></div><div id="component-detail"></div></section>
        ${troubleshooting ? missionNotebook(s) : `<section><h2>${eh(t.basicProbe)}</h2><output class="probe-readout" id="probe-value" aria-live="polite">—</output>
          <dl class="readings"><dt>${eh(t.positive)}</dt><dd id="probe-positive"></dd><dt>${eh(t.negative)}</dt><dd id="probe-negative"></dd></dl>
          <div class="detail-actions">${toolButton('probe-p', t.selectP)} ${toolButton('probe-n', t.selectN)} ${labButton('clear-probe', t.clearProbe)}</div>
          <p class="dim" id="probe-note"></p>
        </section>`}${troubleshooting ? `
        <section><div class="status-heading"><h2>${eh(t.status)}</h2><span id="simulation-state" class="status-badge" role="status">${eh(t.ready)}</span></div><div id="simulation-messages" class="status-messages" aria-live="polite"></div></section>` : ''}
      </aside>${troubleshooting ? '' : `
        <section id="desktop-scope-controls" aria-label="${eh(scopeStrings[lang].timing)}" hidden>
          <h3>${eh(scopeStrings[lang].timing)}</h3>
          <div id="desktop-scope-settings"></div>
          <div id="desktop-scope-probes"></div>
          <button class="lab-button" type="button" data-scope-details-toggle aria-controls="desktop-scope-details" aria-expanded="false">${eh(scopeStrings[lang].details)}</button>
          <div id="desktop-scope-details" hidden></div>
        </section>
      </div>`}
    </div>${troubleshooting ? `
    <p class="live-actions" id="action-status" role="status"></p><p class="sign-help">${eh(t.signHelp)}</p>${missionReport(s)}` : `
      <div class="app-deck" id="workspace-results">
        <div class="app-deck-bar" role="group" aria-label="${eh(w.instruments)}">
          ${deck('scope', scopeStrings[lang].title)}${deck('sketch', app.sketch)}${deck('output', app.output)}${deck('diagnostics', app.diagnostics)}
          <button class="lab-button app-deck-close" type="button" data-deck-close aria-label="${eh(app.close)}">×</button>
        </div>
        <div class="app-deck-body" hidden>
          <div id="deck-scope" class="app-deck-view" hidden><div class="workspace-scope" id="workspace-scope">${scopePanel(lang)}</div><div id="mobile-scope-probes"><div id="app-scope-tools">${scopeTools(lang)}</div></div></div>
          <div id="deck-sketch" class="app-deck-view" hidden>${sketchPanel(micro)}<p class="app-empty">${eh(app.noOutput)}</p></div>
          <div id="deck-output" class="app-deck-view" hidden>${solarPanel(lang) + relayMonitor(mg) + icMonitor(ic) + regulatorMonitor(powerStrings[lang]) + transientPanel(tr)}<p class="app-empty">${eh(app.noOutput)}</p></div>
          <section id="deck-diagnostics" class="app-deck-view" aria-label="${eh(app.diagnostics)}" hidden><div id="simulation-messages" class="status-messages" aria-live="polite"></div></section>
        </div>
      </div>
    </div>
    <div class="app-statusbar"><button type="button" class="status-badge" id="simulation-state" aria-live="polite" aria-controls="deck-diagnostics" data-app-panel="diagnostics">${eh(t.ready)}</button><span id="app-clock" hidden></span><span id="app-selection"></span><p class="live-actions" id="action-status" role="status"></p><span id="workspace-draft-status" role="status"></span></div>
    <div class="app-bottom" role="group" aria-label="${eh(app.editor)}">
      ${panelLink('parts', '+ ' + app.add)}${toolButton('wire', t.wire)}<button class="lab-button" type="button" data-app-panel="measure" aria-controls="workspace-instruments" aria-expanded="false">${eh(app.measure)}</button>
      ${menu(app.more, [command('undo', t.undo), command('redo', t.redo), command('save', t.save), command('analysis',lang==='id'?'Analisis':'Analysis'), command('step', tr.step), command('reset', t.reset), panelLink('controls', w.controls), panelLink('scope', scopeStrings[lang].title), panelLink('sketch', app.sketch), panelLink('output', app.output), panelLink('diagnostics', app.diagnostics), panelLink('instructions', w.guide), ...viewItems, ...helpItems.map(item => item.replace('id="language-link"', 'data-language-link'))])}
    </div>`}
  </section>
</main>
${troubleshooting ? '' : `${shareDialog(lang)}
<dialog class="lab-dialog" id="replace-dialog" aria-labelledby="replace-title" aria-describedby="replace-help">
  <h2 id="replace-title">${eh(ux.switchTitle)}</h2><p id="replace-help">${eh(ux.switchHint)}</p>
  <form method="dialog" class="detail-actions"><button class="lab-button prominent" value="stay" autofocus>${eh(ux.stay)}</button><button class="lab-button" value="save">${eh(ux.saveFirst)}</button><button class="lab-button" value="replace">${eh(ux.discard)}</button></form>
</dialog>
<dialog class="lab-dialog" id="terminal-dialog" aria-labelledby="terminal-title">
  ${dialogClose(t.close)}<h2 id="terminal-title">${eh(ux.chooseTerminal)}</h2><div class="detail-actions" id="terminal-options"></div>
</dialog>
<dialog class="lab-dialog" id="save-dialog" aria-labelledby="save-title">
  ${dialogClose(t.close)}<h2 id="save-title">${eh(t.saveTitle)}</h2><form id="save-form"><label for="save-name">${eh(t.circuitName)}</label><input id="save-name" maxlength="100" required><p id="save-error" role="alert"></p><div class="detail-actions"><button class="lab-button prominent" type="submit">${eh(t.choiceSave)}</button></div></form>
</dialog>
<dialog class="lab-dialog app-file-dialog" id="open-dialog" aria-labelledby="open-title">
  ${dialogClose(t.close)}<h2 id="open-title">${eh(app.explorer)}</h2>
  <div class="app-file-actions">${command('try-ohms', ux.tryOhm)}${command('entry-new', t.new)}${command('resume-draft', ux.resume).replace(' data-app-command', ' hidden data-app-command')}${command('save-as', app.saveAs)}${labButton('import', t.import)}${labButton('export', t.export)}</div>
  ${practiceDock(lang, app.myCircuits)}
</dialog>
<dialog class="lab-dialog" id="shortcut-dialog" aria-labelledby="shortcut-title">${dialogClose(t.close)}<h2 id="shortcut-title">${eh(app.shortcut)}</h2><dl class="readings"><dt>${eh(t.save)}</dt><dd><kbd>Ctrl/⌘ + S</kbd></dd><dt>${eh(t.undo)}</dt><dd><kbd>Ctrl/⌘ + Z</kbd></dd><dt>${eh(t.redo)}</dt><dd><kbd>Ctrl/⌘ + Shift + Z</kbd></dd><dt>${eh(t.remove)}</dt><dd><kbd>Delete</kbd></dd><dt>${eh(ux.cancelTool)}</dt><dd><kbd>Esc</kbd></dd></dl><p>${eh(t.signHelp)}</p></dialog>
<dialog class="lab-dialog" id="import-dialog" aria-labelledby="import-title">
  ${dialogClose(t.close)}<h2 id="import-title">${eh(t.import)}</h2><form id="import-form"><label for="import-text">${eh(t.jsonText)}</label><textarea id="import-text" required maxlength="1000000" spellcheck="false"></textarea><div class="detail-actions"><button class="lab-button prominent" type="submit">${eh(t.loadJson)}</button></div></form>
  <label for="import-file">${eh(t.chooseFile)}</label><input type="file" id="import-file" accept=".json,application/json"><p id="import-error" role="alert"></p>
</dialog>
<dialog class="lab-dialog" id="export-dialog" aria-labelledby="export-title">
  ${dialogClose(t.close)}<h2 id="export-title">${eh(t.export)}</h2><label for="export-text">${eh(t.jsonValue)}</label><textarea id="export-text" readonly spellcheck="false"></textarea>
  <div class="detail-actions">${labButton('download', t.download, 'prominent')}</div>
</dialog>`}` });
}

function workspaceDock(id, title, close, tabs) {
  const panelId = `workspace-${id}`;
  return `<aside class="workspace-dock" id="${panelId}" aria-label="${eh(title)}" hidden>
    <div class="workspace-dock-bar">
      <div class="workspace-dock-tabs" role="tablist" aria-label="${eh(title)}">${tabs.map(([key, label], index) =>
        `<button class="lab-button" type="button" id="${key}-tab" role="tab" aria-controls="${key}-pane" aria-selected="${index === 0}" tabindex="${index === 0 ? 0 : -1}">${eh(label)}</button>`).join('')}</div>
      <button class="lab-button workspace-dock-close" type="button" data-workspace-close="${id}" aria-label="${eh(close)}"><span aria-hidden="true">×</span></button>
    </div>
    ${tabs.map(([key, , content], index) => `<div class="workspace-dock-content" id="${key}-pane" role="tabpanel" aria-labelledby="${key}-tab"${index === 0 ? '' : ' hidden'}>${content}</div>`).join('')}
  </aside>`;
}

function practiceDock(lang, myCircuits) {
  const w = workspaceStrings[lang];
  const t = strings[lang];
  const m = meterStrings[lang];
  const ux = labExperience[lang];
  const filters = `<div class="workspace-example-filters">
    <label class="visually-hidden" for="example-query">${eh(ux.findExamples)}</label><input class="workspace-search" id="example-query" type="search" autocomplete="off" placeholder="${eh(ux.findExamples)}">
    <label class="visually-hidden" for="example-family">${eh(ux.family)}</label><select id="example-family">${['all', 'dc', 'transient', 'scope', 'micro'].map(key => `<option value="${key}">${eh(ux[key])}</option>`).join('')}</select>
    </div><p id="examples-empty" role="status" hidden>${eh(ux.noExamples)}</p>`;
  return workspaceDock('practice', w.practice, t.close, [
    ['saved-circuits', myCircuits, '<div id="saved-list"></div><p id="open-error" role="alert"></p>'],
    ['meter-exercises', m.practice, exampleShelf({ lang, id: 'meter-practice', title: m.practice, description: m.practiceIntro,
      cards: meterLessons.map(lesson => `<article class="example-card" id="meter-practice-${lesson.mode}"><h3>${eh(lesson[lang].title)}</h3><p>${eh(lesson[lang].step)}</p><div class="detail-actions"><button class="lab-button" data-meter-lesson="${lesson.mode}" type="button" aria-label="${eh(`${m.load} · ${lesson[lang].title}`)}">${eh(m.load)}</button></div></article>`).join('') })],
    ['circuit-examples', t.circuits, exampleShelf({ lang, id: 'examples', title: t.titleExamples, cards: exampleCards(lang, true), filters })]
  ]);
}

function sketchPanel(t) {
  return `<section class="sketch-panel" id="sketch-panel" aria-label="${eh(t.editor)}" hidden>
    <div class="sketch-head">
      <label for="sketch-board">${eh(t.board)}</label><select id="sketch-board"></select>
      ${labButton('micro-power', t.supply)}<output id="sketch-power"></output>
    </div>
    <dl class="sketch-pins" id="sketch-pins" aria-label="${eh(t.output)}"></dl>
    <details id="sketch-editor-details"><summary>${eh(t.editor)}</summary>
      <label class="visually-hidden" for="sketch-source">${eh(t.code)}</label>
      <textarea id="sketch-source" rows="12" maxlength="${sketchLimit}" spellcheck="false" autocapitalize="off" autocomplete="off" wrap="off"></textarea>
      <div class="sketch-actions">${labButton('sketch-apply', t.apply, 'prominent')}${labButton('sketch-jump', t.jump).replace('type="button"', 'type="button" hidden')}<output id="sketch-changes"></output></div>
      <p id="sketch-error" role="status"></p>
      <details class="sketch-help"><summary>${eh(t.help)}</summary><p>${eh(t.api)}</p><p>${eh(t.model)}</p>
        <a href="https://docs.arduino.cc/learn/programming/reference/">${eh(t.reference)}</a> · <a href="https://docs.espressif.com/projects/esp-dev-kits/en/latest/esp32/esp32-devkitc/user_guide.html">${eh(t.espReference)}</a>
      </details>
    </details>
    <details open id="sketch-serial-details"><summary>${eh(t.serial)}</summary>
      <pre class="serial-output" id="sketch-serial" tabindex="0" aria-label="${eh(t.serial)}">${eh(t.noSerial)}</pre>
      ${labButton('serial-clear', t.clear)}
    </details>
  </section>`;
}

function transientPanel(t) {
  const plot = (id, label) => `<div class="transient-plot-wrap">
      <h4 id="transient-${id}-label"><span id="transient-${id}-caption">${eh(label)}</span> <output id="transient-${id}-value" aria-live="off">—</output></h4>
      <svg class="transient-plot" id="transient-${id}" role="img" aria-labelledby="transient-${id}-label"></svg>
    </div>`;
  return `<section class="transient-panel" id="transient-panel" aria-labelledby="transient-heading" hidden>
    <div class="transient-heading"><h3 id="transient-heading">${eh(t.heading)}</h3><label id="transient-capacitor-control"><span id="transient-component-label">${eh(t.component)}</span> <select id="transient-capacitor"></select></label></div>
    ${plot('voltage', t.voltage)}${plot('current', t.current)}
    <p class="transient-axis">${eh(t.seconds)}<span id="transient-event" role="status"></span></p>
  </section>`;
}

function relayMonitor(t) {
  return `<section class="relay-monitor" id="relay-monitor" aria-labelledby="relay-title" hidden>
    <h3 id="relay-title"></h3><dl>
      <div><dt>${eh(t.coilCurrent)}</dt><dd id="relay-current">—</dd></div>
      <div><dt>${eh(t.contact)}</dt><dd id="relay-position" aria-live="polite">—</dd></div>
      <div><dt>${eh(t.pickupTime)}</dt><dd id="relay-pickup">—</dd></div>
      <div><dt>${eh(t.dropoutTime)}</dt><dd id="relay-dropout">—</dd></div>
    </dl>
  </section>`;
}

function icMonitor(t) {
  const readings = [['input-a', t.inputA], ['input-b', t.inputB], ['timing', t.threshold], ['output', t.output], ['secondary', t.output]];
  return `<section class="relay-monitor ic-monitor" id="ic-monitor" aria-labelledby="ic-title" hidden>
    <h3 id="ic-title"></h3><dl>${readings.map(([key, label]) => `<div id="ic-${key}-row" hidden><dt id="ic-${key}-label">${eh(label)}</dt><dd id="ic-${key}">—</dd></div>`).join('')}</dl>
  </section>`;
}

function scopeTools(lang) {
  const t = scopeStrings[lang];
  return `<div class="scope-tools"><button class="lab-button" type="button" data-action="scope-toggle" aria-expanded="false" aria-controls="scope-panel scope-probes">${eh(t.title)}</button>
    <div id="scope-probes" class="scope-probes" hidden>${scopeLeads.map(key => {
      const label = key === 'reference' ? t.reference : key.toUpperCase();
      return `<div class="scope-lead ${key}"><strong>${eh(label)}</strong><span id="scope-pin-${key}"></span>
        ${toolButton(`scope-${key}`, `${t.attach} ${key === 'reference' ? 'REF' : label}`, null, key === 'reference' ? `${t.attach} ${label}` : null)}
        <button class="lab-button scope-detach" data-action="scope-remove-${key}" type="button" aria-label="${eh(`${t.detach} ${label}`)}">×</button></div>`;
    }).join('')}</div><button class="lab-button" data-workspace-view-scope type="button">${eh(labExperience[lang].viewScope)}</button></div>`;
}

function scopePanel(lang) {
  const t = scopeStrings[lang];
  const bjt = transistorStrings[lang];
  const number = new Intl.NumberFormat(lang);
  const field = (key, label, options) => {
    const category = ['timeDiv', 'trigger'].includes(key) ? 'scope-basic' : key.endsWith('Div') ? 'scope-advanced scope-scale' : 'scope-advanced';
    return `<label class="${category}">${eh(label)}<select data-scope-field="${key}" id="scope-${key}">${options.map(([value, name]) => `<option value="${eh(value)}">${eh(name)}</option>`).join('')}</select></label>`;
  };
  return `<section class="scope-panel" id="scope-panel" aria-labelledby="scope-heading" hidden>
    <header class="scope-heading"><h3 id="scope-heading" tabindex="-1">${eh(t.title)}</h3><span id="scope-status" role="status"></span><div class="tool-group"><button class="lab-button" data-workspace-expand-scope type="button" aria-controls="scope-plot" aria-pressed="false"><span class="scope-label-mobile">${eh(labExperience[lang].expandScope)}</span><span class="scope-label-focus">${eh(t.focus)}</span><span class="scope-label-return">${eh(t.backToSchematic)}</span></button><button class="lab-button" data-workspace-hide-scope type="button" aria-label="${eh(strings[lang].close)}">×</button></div></header>
    <div class="workspace-scope-display"><svg id="scope-plot" role="img" aria-labelledby="scope-heading" aria-describedby="scope-axis"></svg>
    <div class="scope-axis"><span id="scope-axis"></span><span id="scope-clipping" hidden>${eh(t.clipping)}</span>
      <div class="scope-quick-readings" aria-label="${eh(t.channelReadings)}">${scopeChannels.map(key => `<div class="scope-channel ${key}"><strong>${key.toUpperCase()}</strong><span id="scope-quick-vpp-${key}">—</span><span id="scope-quick-frequency-${key}">—</span></div>`).join('')}</div>
    </div></div>
    <div id="scope-focus-cursors" hidden></div>
    <div id="mobile-scope-settings"><div class="workspace-scope-settings" id="scope-settings-content"><div class="scope-settings" role="group" aria-label="${eh(t.timing)}">
      ${field('timeDiv', 'Time/div', timeDivisions.map(value => [value, value < 1 ? `${number.format(value * 1000)} ms` : `${number.format(value)} s`]))}
      ${scopeChannels.map(key => field(`${key}Div`, `${key.toUpperCase()} Volt/div`, voltDivisions.map(value => [value, `${number.format(value)} V`]))).join('')}
      ${field('trigger', t.trigger, scopeChannels.map(key => [key, key.toUpperCase()]))}
      <label class="scope-advanced">${eh(t.level)}<input type="number" required min="-36" max="36" step="any" id="scope-level" data-scope-field="level"></label>
      ${field('edge', t.edge, triggerEdges.map(key => [key, t[key]]))}
    </div><fieldset class="scope-cursors scope-advanced"><legend>${eh(t.cursors)}</legend>
      ${['A', 'B'].map(key => `<label>${key}<input type="range" min="0" max="1" step="0.001" id="scope-cursor${key}" data-scope-field="cursor${key}"></label>`).join('')}
      <output id="scope-delta" aria-live="polite"></output></fieldset></div></div>
    <div id="mobile-scope-details"><div id="scope-details-content"><div class="scope-measurements">${scopeChannels.map(key => `<div class="scope-channel ${key}"><h4>${key.toUpperCase()}</h4>
      <dl><div><dt>Vpp</dt><dd id="scope-vpp-${key}">—</dd></div><div><dt>${eh(t.period)}</dt><dd id="scope-period-${key}">—</dd></div>
      <div><dt>${eh(t.frequency)}</dt><dd id="scope-frequency-${key}">—</dd></div>
      <div><dt>Vmin</dt><dd id="scope-min-${key}">—</dd></div>
      <div><dt>Vmax</dt><dd id="scope-max-${key}">—</dd></div>
      <div data-pulse-metric hidden><dt>${eh(t.highWidth)}</dt><dd id="scope-high-${key}">—</dd></div>
      <div data-pulse-metric hidden><dt>${eh(t.dutyCycle)}</dt><dd id="scope-duty-${key}">—</dd></div></dl><p id="scope-note-${key}"></p></div>`).join('')}</div>
    <section class="scope-thresholds" id="scope-thresholds" hidden><h4>${eh(bjt.thresholds)}</h4><dl class="readings">
      <dt>${eh(bjt.rising)}</dt><dd id="scope-input-rising">—</dd>
      <dt>${eh(bjt.falling)}</dt><dd id="scope-input-falling">—</dd>
      <dt>${eh(bjt.hysteresis)}</dt><dd id="scope-hysteresis">—</dd>
    </dl></section></div></div>
  </section>`;
}

function solarPanel(lang) {
  const t = solarStrings[lang];
  const readings = ['soc', 'time', 'outputCurrent', 'batteryCurrent', 'voltage', 'panelVoltage', 'panelCurrent', 'loadCurrent', 'inputPower', 'outputPower'];
  return `<section class="solar-panel" id="solar-results" aria-labelledby="solar-results-heading" hidden>
    <div class="solar-panel-bar"><h3 id="solar-results-heading">${eh(t.results)}</h3><a href="${articlePath(lang, solarSlug)}">${eh(t.guide)}</a></div>
    <div class="solar-panel-controls">
    <dl class="solar-readings">${readings.map(key => `<div><dt>${eh(t[key])}</dt><dd data-solar-reading="${key}">—</dd></div>`).join('')}</dl>
    <form class="solar-controls">
      <label>${eh(t.irradiance)}<input id="solar-irradiance" type="number" min="0" max="1000" step="any" required></label>
      <label>${eh(t.socInitial)}<input id="solar-initial" type="number" min="10" max="100" step="any" aria-describedby="solar-initial-hint" required></label>
      <button class="lab-button" type="submit">${eh(t.apply)}</button>
      <button class="lab-button" type="button" data-solar-reset>${eh(t.reset)}</button>
      <div class="solar-preset">${[0, 200, 1000].map((level, i) => `<button class="lab-button" type="button" data-solar-level="${level}">${eh(t.lightLevels[i])}</button>`).join('')}</div>
      <label>${eh(t.speed)}<select id="solar-speed">${solarSpeeds.map(value => `<option value="${value}"${value === 60 ? ' selected' : ''}>×${value}</option>`).join('')}</select></label>
      <label class="solar-load"><input id="solar-load" type="checkbox"><span id="solar-load-label">${eh(t.load)}</span></label>
      <p id="solar-initial-hint">${eh(t.initialHint)}</p>
    </form>
    </div>
    <figure class="solar-history"><figcaption>${eh(t.chargeHistory)}</figcaption>
      <svg id="solar-history" viewBox="0 0 580 199" role="img" aria-label="${eh(t.chargeHistory)}"></svg>
      <ul class="solar-legend"><li class="solar-soc-line">${eh(t.soc)}</li><li class="solar-battery-line">${eh(t.batteryCurrent)}</li><li class="solar-output-line">${eh(t.outputCurrent)}</li></ul>
      <ol id="solar-events"></ol>
    </figure>
  </section>`;
}

function regulatorMonitor(t) {
  return `<section class="relay-monitor regulator-monitor" id="regulator-monitor" aria-labelledby="regulator-title" hidden>
    <h3 id="regulator-title"></h3><dl>${['status', 'vin', 'vout', 'current', 'loss'].map(key =>
      `<div><dt>${eh(t[key])}</dt><dd id="regulator-${key}">—</dd></div>`).join('')}</dl>
    <p>${eh(t.instantaneous)}</p>
  </section>`;
}

const missionButton = (action, title, attributes = '') => `<button class="lab-button" type="button" data-mission-action="${action}" ${attributes}>${eh(title)}</button>`;

function missionCatalog(lang) {
  const copy = missionStrings[lang];
  return `<section class="examples mission-catalog" id="mission-catalog" aria-labelledby="mission-catalog-title">
    <h2 id="mission-catalog-title" tabindex="-1">${eh(copy.catalog)}</h2>
    <div class="example-grid">${missions.map(mission => {
      const [name, symptom] = missionText(mission, lang);
      return `<article class="example-card" id="mission-${mission.id}" data-mission-card="${mission.id}"><h3>${eh(name)}</h3><p>${eh(symptom)}</p><div class="detail-actions"><button class="lab-button prominent" type="button" aria-label="${eh(`${copy.start} · ${name}`)}">${eh(copy.start)}</button><span class="mission-completed" hidden>${eh(copy.completed)}</span></div></article>`;
    }).join('')}</div>
    <h2>${lang==='id'?'Diagnosis audio':'Audio diagnosis'}</h2>
    <p><a class="lab-button" href="${labPath(lang)}?analysis=diagnosis&amp;case=fault-line">${lang==='id'?'22 kasus lanjutan analog dan digital':'22 advanced analog and digital cases'}</a></p>
    <div class="example-grid">${audioCases.map(item=>`<article class="example-card"><h3>${eh(item.title[lang==='id'?0:1])}</h3><a class="lab-button" href="${labPath(lang)}?analysis=diagnosis&amp;case=${item.id}">${eh(copy.start)}</a></article>`).join('')}</div>
  </section>`;
}

function missionBrief(s) {
  return `<section class="mission-brief lab-panel" aria-labelledby="mission-title">
    <div class="mission-brief-head"><h2 id="mission-title" tabindex="-1"></h2><span id="mission-stage" role="status"></span></div>
    <dl><div><dt>${eh(s.symptom)}</dt><dd id="mission-symptom"></dd></div><div><dt>${eh(s.healthy)}</dt><dd id="mission-healthy"></dd></div></dl>
    <div class="detail-actions">${missionButton('catalog', s.catalogBack)}${missionButton('hint', s.hint)}${missionButton('restart', s.restart)}${missionButton('new', s.newCase, 'hidden')}</div>
    <p id="mission-hint-text" role="status"></p><p id="mission-storage" role="status" hidden>${eh(s.storageWarning)}</p>
  </section>`;
}

function missionNotebook(s) {
  return `<section class="mission-notebook" id="mission-notebook" aria-labelledby="mission-evidence-heading">
    <h2 id="mission-evidence-heading">${eh(s.evidence)}</h2>
    <p class="dim" id="mission-evidence-empty">${eh(s.emptyEvidence)}</p>
    <ol id="mission-evidence-list"></ol>
    <p><a href="#mission-meter">${eh(s.investigate)}</a></p>
    <form id="mission-diagnosis">
      <p class="dim">${eh(s.chooseEvidence)}</p>
      <label>${eh(s.component)}<select id="mission-part" required></select></label>
      <label>${eh(s.fault)}<select id="mission-fault" required></select></label>
      <button class="lab-button prominent" type="submit">${eh(s.diagnose)}</button>
    </form>
    <form id="mission-repair" hidden>
      <h3>${eh(s.repair)}</h3>
      <div id="mission-replacement-controls"><label><span id="mission-replacement-label">${eh(s.replacement)}</span><select id="mission-replacement" required></select></label>
      <label id="mission-repair-choice" hidden>${eh(s.repairAction)}<select id="mission-repair-action"><option value="">${eh(s.select)}</option><option value="reorient">${eh(s.reorient)}</option><option value="replace">${eh(s.replace)}</option></select></label>
      <button class="lab-button prominent" type="submit" id="mission-repair-submit">${eh(s.replace)}</button></div>
      <p class="dim" id="mission-repair-help">${eh(s.repairReady)}</p>
      ${missionButton('verify', s.verify, 'disabled')}
    </form>
    <p id="mission-feedback" role="status"></p>
  </section>`;
}

function missionReport(s) {
  return `<section class="mission-review lab-panel" id="mission-review" aria-labelledby="mission-review-heading" hidden>
    <h2 id="mission-review-heading" tabindex="-1">${eh(s.review)}</h2><p id="mission-review-diagnosis"></p>
    <table><thead><tr><th scope="col">${eh(s.quantity)}</th><th scope="col">${eh(s.before)}</th><th scope="col">${eh(s.after)}</th></tr></thead><tbody id="mission-review-values"></tbody></table>
  </section>`;
}

function meterSummary(m) {
  return `<div class="meter-summary" id="meter-summary" hidden><span id="meter-connection"></span><output id="meter-value" aria-label="${eh(m.reading)}" aria-live="polite">—</output><span id="meter-status" role="status"></span></div>`;
}

function meterPanel(lang, troubleshooting) {
  const m = meterStrings[lang];
  const s = missionStrings[lang];
  const lead = (key, choose, remove) => `<div class="meter-lead meter-lead-${key}">
    <span class="meter-lead-point" id="meter-${key}-point"></span>
    ${toolButton(`meter-${key}`, choose, null, troubleshooting ? null : choose, troubleshooting ? null : scopeStrings[lang].attach)}
    <button class="lab-button meter-detach" data-action="meter-remove-${key}" type="button" aria-label="${eh(remove)}" title="${eh(remove)}"><span aria-hidden="true">×</span></button>
  </div>`;
  const controls = `<section class="meter-panel" id="meter-panel" aria-label="${eh(m.title)}"${troubleshooting ? ' hidden' : ''}>
      <div class="meter-settings">
        <label for="meter-mode">${eh(m.mode)}<select id="meter-mode">${Object.entries(m.modes).map(([mode, title]) => `<option value="${mode}">${eh(title)}</option>`).join('')}</select></label>
        <label for="meter-port">${eh(m.redPort)}<select id="meter-port"><option value="v-ohm">V/Ω</option><option value="amp">A/mA</option></select></label>
        <span class="meter-com">${eh(m.com)}</span>
        <button class="lab-button" type="button" data-action="meter-sound" aria-pressed="false" hidden>${eh(m.sound)}</button>
      </div>
      <p class="meter-help" id="meter-help"></p><p class="meter-help" id="meter-audio-error" role="status" hidden>${eh(m.soundError)}</p>
      <div class="meter-leads">${lead('red', m.placeRed, m.removeRed)} ${lead('black', m.placeBlack, m.removeBlack)}</div>
      ${troubleshooting ? '' : `<div class="meter-pair-action">${labButton('meter-place-pair', labExperience[lang].pair)}</div>`}
      <div class="meter-panel-footer"><span id="meter-placement" role="status"></span><a href="${troubleshooting ? '#mission-notebook' : '#meter-practice'}">${eh(troubleshooting ? s.evidence : m.practiceLink)}</a></div>
    </section>`;
  if (!troubleshooting) return controls;
  return `<div class="meter-dock" id="mission-meter">
    <div class="meter-strip"><button class="lab-button meter-toggle" data-action="meter-toggle" type="button" aria-expanded="false" aria-controls="meter-panel">${eh(m.title)}</button></div>
    ${controls}${meterSummary(m)}
    <div class="mission-record">${missionButton('record', s.record, 'disabled')}<span id="mission-record-note" role="status"></span></div>
  </div>`;
}

function lessonIndex(lang) {
  const c = copy[lang];
  const title = c.collectionTitle;
  const description = c.listDescription;
  const shareImage = { src: labAsset('circuit-collection.jpg'), width: 1200, height: 630, alt: `ECSchema · ${title}` };
  return shell({ lang, path: lessonsPath, title, description, shareImage, module: 'share.mjs', current: 'articles', content: `
<main class="lab-main" id="main-content">
  <div class="lesson-hero collection-hero">
    <div><h1>${eh(title)}</h1><p>${eh(description)}</p></div>
    <button type="button" class="lab-button prominent" aria-haspopup="dialog" aria-controls="share-dialog"
      data-share="${lessonsPath(lang)}" data-title="${eh(title)}" data-share-description="${eh(description)}" data-share-image="${eh(shareImage.src)}">
      <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M8.7 10.6 15.3 7m-6.6 6.4 6.6 3.6"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="5.5" r="3"/><circle cx="18" cy="18.5" r="3"/>
      </svg>${eh(c.shareCollection)}
    </button>
  </div>
  <div class="example-grid">${exampleCards(lang, false)}</div>
</main>
${shareDialog(lang)}` });
}

function solarLessonPage(lang, lesson) {
  const t = solarArticle[lang];
  const [title, description] = lesson[lang];
  const path = locale => articlePath(locale, solarSlug);
  const target = examplePath(lang, solarSlug);
  const fullImage = { src: labAsset(`solar-${lang}-full.jpeg`), width: 1200, height: 630, alt: t.fullAlt };
  const schematic = { ...fullImage, src: labAsset(`solar-${lang}-schematic.jpeg`), alt: t.schematicAlt };
  const canonical = origin + path(lang);
  const articleName = copy[lang].articleIndex;
  const openText = lang === 'id' ? 'Buka di Virtual Lab' : 'Open in Virtual Lab';
  const date = '2026-12-04';
  const organization = { '@type': 'Organization', name: 'ECSchema', url: origin };
  const structuredData = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'Article', headline: title, description, inLanguage: lang, datePublished: date,
      mainEntityOfPage: canonical, image: origin + fullImage.src, author: organization, publisher: organization },
    { '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: articleName, item: origin + lessonsPath(lang) },
      { '@type': 'ListItem', position: 2, name: t.breadcrumb, item: canonical }
    ] }
  ] };
  const paragraphs = values => values.map(value => `<p>${eh(value)}</p>`).join('');
  const list = values => values.map(([heading, body]) => `<li><strong>${eh(heading)}</strong> ${eh(body)}</li>`).join('');
  return shell({ lang, path, title, description, module: 'share.mjs', current: 'article',
    shareImage: fullImage, structuredData, content: `
<main class="lesson-main" id="main-content">
  <div class="lesson-hero">
    <a href="${lessonsPath(lang)}">${eh(articleName)}</a>
    <h1>${eh(title)}</h1><p>${eh(description)}</p>
    <time datetime="${date}">${eh(new Intl.DateTimeFormat(lang, { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(date)))}</time>
    <div class="detail-actions">
      <a class="lab-link prominent" href="${target}" data-analytics-event="solar_charger_lab_open">${eh(openText)}</a>
      ${exampleShareButton(lang, lesson, true)}
    </div>
  </div>
  <article class="lab-panel lesson-content solar-article">
    <figure>${screenshot(schematic, t.schematicAlt)}</figure>
    <h2>${eh(t.partsTitle)}</h2><ul>${list(t.parts)}</ul>
    <h2>${eh(t.stepsTitle)}</h2><ol>${list(t.steps)}</ol>
    <figure>${screenshot(fullImage, t.fullAlt)}<figcaption>${eh(t.fullAlt)}</figcaption></figure>
    <h2>${eh(t.tableTitle)}</h2>
    <div class="solar-table" tabindex="0" role="region" aria-label="${eh(t.tableTitle)}"><table>
      <thead><tr>${t.tableHeads.map(label => `<th scope="col">${eh(label)}</th>`).join('')}</tr></thead>
      <tbody>${t.tableRows.map(([label, ...cells]) => `<tr><th scope="row">${eh(label)}</th>${cells.map(cell => `<td>${eh(cell)}</td>`).join('')}</tr>`).join('')}</tbody>
    </table></div>
    <h2>${eh(t.theoryTitle)}</h2>${paragraphs(t.theory)}
    <h2>${eh(t.checkTitle)}</h2>
    ${t.checks.map(([question, answer]) => `<details><summary>${eh(question)}</summary><p>${eh(answer)}</p></details>`).join('')}
    <h2>${eh(powerStrings[lang].related)}</h2>
    <ul>${lesson.related.map(slug => `<li><a href="${articlePath(lang, slug)}">${eh(templates.find(item => item.slug === slug)[lang][0])}</a></li>`).join('')}</ul>
  </article>
</main>
${shareDialog(lang)}` });
}

function tableTitle(lang, lesson) {
  const labels = lesson.slug === 'bjt-discrete-logic' ? ['Tabel kebenaran', 'Truth table']
    : lesson.slug === 'bjt-schmitt-trigger' ? ['Ambang histeresis', 'Hysteresis thresholds']
    : lesson.slug.startsWith('radio-') ? ['Pembawa uji dan sinyal hasil demodulasi', 'Test carrier and recovered signal'] : null;
  return labels ? labels[lang === 'id' ? 0 : 1] : (lesson.type === 'power' ? powerStrings[lang].timing : icStrings[lang].timing);
}

function modelNotes(lang, slug) {
  const notes = [];
  const add = (id, en) => notes.push(lang === 'id' ? id : en);
  if (slug === 'rc-charge-discharge') add(
    'Untuk respons cepat, atur C1 ke 3 µF dan R1 ke 1 kΩ. Konstanta waktunya 3 ms. Dari 0 V, setelah 50 ms tegangan sudah sekitar 11,999999 V. Satu Langkah maju 100 ms. Periksa sumbu waktu grafik saat membandingkan hasil.',
    'For a fast response set C1 to 3 µF and R1 to 1 kΩ. The time constant is 3 ms. Starting at 0 V, the voltage reaches about 11.999999 V after 50 ms. Each Step advances 100 ms. Check the time axis when comparing traces.');
  if (/^(radio-|speaker-(volume|crossover|mono)|amplifier-mono|push-pull-class-|sound-system-)/.test(slug)) add(
    'Frekuensi latihan diperlambat agar siklus terlihat. Baca periode T dalam detik pada osiloskop dan hitung f = 1/T. Bandingkan rasio frekuensi dalam contoh ini. Untuk perangkat fisik, hitung kembali filter, impedansi dan lebar pita pada frekuensi sebenarnya.',
    'The exercise uses scaled frequencies so you can follow each cycle. Read period T in seconds on the scope and use f = 1/T. Compare frequency ratios within this example. Recalculate filters, impedance and bandwidth at the actual operating frequency for hardware.');
  if (/^(opamp-|amplifier-|speaker-(mono|volume|crossover)|sound-system-|push-pull-class-)/.test(slug)) add(
    'Daya pada beban resistif adalah rerata v(t) × i(t). Untuk sinus tanpa offset gunakan Vpp²/(8R). Model ideal tidak menghitung seluruh arus catu rangkaian aktif. Gunakan hasil ini untuk menilai sinyal. Efisiensi, suhu dan kemampuan menggerakkan speaker fisik memerlukan model daya yang sesuai.',
    'Power in a resistive load is the average of v(t) × i(t). For a sine with zero offset use Vpp²/(8R). Ideal active stages omit supply current. These readings describe the signal. Efficiency, temperature and physical speaker drive require a suitable power model.');
  if (slug.startsWith('opamp-')) add(
    'Pilih setiap op-amp di Properti, lalu pilih Dengan catu dan batas arus. Model generik memakai arus diam 1 mA, batas ±40 mA, jarak 0,2 V dari rel, keluaran 2 Ω, pole 1 Hz dan gain DC 100.000. Periksa catu dan kliping sebelum membaca gain.',
    'Select each op-amp in Properties and choose Supply and current limits. The generic model has 1 mA idle current, a ±40 mA limit, 0.2 V rail headroom, 2 Ω output resistance, a 1 Hz pole and 100,000 DC gain. Check the supply and clipping before reading gain.');
  if (slug === 'opamp-inverting') add(
    'Uji R5 = 100 Ω pada titik awal 6 V. Dalam model ideal, 7,2 mW pada baterai hanya mencakup pembagi, sedangkan R5 menerima sekitar 360 mW dari keluaran ideal. Dengan model catu pada U1 dan U2, batas arus menurunkan tegangan R5 ke sekitar 4,007 V dan dayanya ke 160,53 mW.',
    'Try R5 = 100 Ω at the initial 6 V bias. In ideal mode the battery accounts for just the divider at 7.2 mW while R5 receives about 360 mW from the ideal output. With supply limits on U1 and U2, current limiting brings R5 down to about 4.007 V and 160.53 mW.');
  return notes.map(note => '<p class="model-note">' + eh(note) + '</p>').join('');
}

function lessonPage(lang, lesson) {
  if (lesson.slug === solarSlug) return solarLessonPage(lang, lesson);
  const t = strings[lang];
  const c = copy[lang];
  const [title, description, explanation, experiment] = lesson[lang];
  const path = locale => articlePath(locale, lesson.slug);
  const target = examplePath(lang, lesson.slug);
  const reading = value => lang === 'id' ? String(value).replace(/(\d)\.(?=\d)/g, '$1,') : value;
  return shell({ lang, path, title, description, module: 'share.mjs', current: 'article', shareImage: exampleImage(lang, lesson), content: `
<main class="lesson-main" id="main-content">
  <div class="lesson-hero"><a href="${lessonsPath(lang)}">${eh(c.articleIndex)}</a><h1>${eh(title)}</h1><p>${eh(description)}</p><div class="detail-actions">${callToAction(target, c.try, 'prominent')} ${exampleShareButton(lang, lesson)}</div></div>
  <article class="lab-panel lesson-content">
    <h2>${eh(c.theory)}</h2><p>${eh(explanation)}</p>${modelNotes(lang, lesson.slug)}
    ${lesson.readings ? `<h2>${eh(c.expected)}</h2><table><thead><tr>${[c.component, t.voltage, t.current, t.power].map(name => `<th scope="col">${eh(name)}</th>`).join('')}</tr></thead><tbody>${lesson.readings.map(([id, ...numbers]) => {
      const label = Array.isArray(id) ? id[lang === 'id' ? 0 : 1] : id.replace('closed / tertutup', lang === 'id' ? 'tertutup' : 'closed').replace('open / terbuka', lang === 'id' ? 'terbuka' : 'open');
      return `<tr><th scope="row">${eh(reading(label))}</th>${numbers.map(item => `<td>${eh(reading(item))}</td>`).join('')}</tr>`;
    }).join('')}</tbody></table>` : ''}
    ${lesson.timing ? `<h2>${eh(tableTitle(lang, lesson))}</h2><table><tbody>${lesson.timing[lang].map(([label, value]) =>
      `<tr><th scope="row">${eh(label)}</th><td>${eh(value)}</td></tr>`).join('')}</tbody></table>` : ''}
    <h2>${eh(c.try)}</h2><p>${eh(experiment)}</p>
    ${courseCatalog.filter(course => course.key === lesson.type).map(course => '<p>' + callToAction(course.path(lang), course.copy[lang].title) + '</p>').join('')}
    ${lesson.slug === 'ohms-law' ? `<p><a href="${tutorialPath(lang)}">${eh(tutorial[lang].title)}</a></p>` : ''}
    ${lesson.related?.length ? `<h2>${eh(powerStrings[lang].related)}</h2><ul>${lesson.related.map(slug =>
      `<li><a href="${articlePath(lang, slug)}">${eh(templates.find(item => item.slug === slug)[lang][0])}</a></li>`).join('')}</ul>` : ''}
  </article>
</main>
${shareDialog(lang)}` });
}

function tutorialPage(lang) {
  const t = strings[lang];
  const guide = tutorial[lang];
  const advanced = advancedTutorial[lang];
  const isPhoneShot = shot => tutorialImage(lang, shot).width === 390;
  const start = `<a class="lab-link prominent" href="${ohmsLab(lang)}" data-analytics-event="tutorial_lab_open">${eh(guide.cta)}</a>`;
  return shell({ lang, path: tutorialPath, title: guide.title, description: guide.intro, module: 'share.mjs', current: 'article',
    shareImage: { ...tutorialShot(lang, 'meter'), alt: lang === 'id' ? 'Multimeter lab mengukur tegangan resistor sebesar 12 V.' : 'The lab multimeter measures 12 V across a resistor.' }, content: `
<main class="tutorial-page" id="main-content">
  <header class="tutorial-hero">
    <h1>${eh(guide.title)}</h1><p>${eh(guide.intro)}</p>
    <div class="detail-actions">${start} ${shareButton(tutorialPath(lang), t.share, guide.title)}</div>
  </header>
  <nav class="tutorial-contents" aria-label="${eh(guide.content)}"><ol>${guide.steps.map(([id, title]) =>
    `<li><a href="#${id}">${eh(title)}</a></li>`).join('')}</ol></nav>
  ${guide.steps.map(([id, title, instructions, figures], index) => `
  <section class="tutorial-step" id="${id}" aria-labelledby="${id}-heading">
    <h2 id="${id}-heading">${index + 1}. ${eh(title)}</h2>
    <ol class="tutorial-instructions">${instructions.map(instruction => `<li>${eh(instruction)}</li>`).join('')}</ol>
    <div class="tutorial-figures${figures.every(([shot]) => isPhoneShot(shot)) ? ' tutorial-figures-phones' : ''}">
      ${figures.map(([shot, caption]) => `<figure${isPhoneShot(shot) ? ' class="tutorial-phone"' : ''}>${screenshot(tutorialShot(lang, shot), caption)}<figcaption>${eh(caption)}</figcaption></figure>`).join('')}
    </div>
  </section>`).join('')}
  <h2 id="analysis-guides">${eh(advanced.title)}</h2>
  <p>${eh(advanced.lead)}</p>
  <nav class="tutorial-contents" aria-labelledby="analysis-guides"><ol>${advanced.topics.map(([id, title]) =>
    `<li><a href="#guide-${id}">${eh(title)}</a></li>`).join('')}</ol></nav>
  ${advanced.topics.map(([id, title, target, steps, shot, caption]) => `
  <section class="tutorial-step tutorial-analysis" id="guide-${id}" aria-labelledby="guide-${id}-heading">
    <h3 id="guide-${id}-heading"><a href="${labPath(lang)}?analysis=${eh(target)}">${eh(title)}</a></h3>
    <ol class="tutorial-instructions">${steps.map(step => `<li>${eh(step)}</li>`).join('')}</ol>
    ${shot ? `<div class="tutorial-figures"><figure${isPhoneShot(shot) ? ' class="tutorial-phone"' : ''}>${screenshot(tutorialShot(lang, shot), caption)}<figcaption>${eh(caption)}</figcaption></figure></div>` : ''}
  </section>`).join('')}
  <div class="tutorial-next detail-actions">${start} ${callToAction(`${labPath(lang)}#meter-practice`, guide.meter)} ${callToAction(articlePath(lang, 'ohms-law'), guide.article)}</div>
</main>
${shareDialog(lang)}` });
}

function coursesPage(lang) {
  const { menu, indexIntro, share } = radioCourse[lang];
  return shell({ lang, path: coursesPath, title: menu, description: indexIntro,
    module: 'share.mjs', current: 'courses', content: `
<main class="lesson-main" id="main-content">
  <header class="lesson-hero"><h1>${eh(menu)}</h1><p>${eh(indexIntro)}</p></header>
  <div class="course-list">
  ${courseCatalog.filter(course => !course.parent).map(({ key, path, copy }) => {
    const course = copy[lang];
    const followup = courseCatalog.find(item => item.parent === key);
    return `<article class="lab-panel course-card" aria-labelledby="${key}-course-title">
    <div>
      <h2 id="${key}-course-title"><a href="${path(lang)}">${eh(course.title)}</a></h2>
      <p>${eh(course.intro)}</p>
      <p class="dim">${course.modules.length} ${lang === 'id' ? 'modul simulasi' : 'simulation modules'}</p>
      ${followup ? `<p><a href="${followup.path(lang)}">${eh(followup.copy[lang].title)}</a></p>` : ''}
    </div>
    <div class="detail-actions">${callToAction(path(lang), lang === 'id' ? 'Lihat silabus' : 'View syllabus', 'prominent')}
      ${shareButton(path(lang), share, course.title)}</div>
  </article>`;
  }).join('\n')}
  </div>
</main>
${shareDialog(lang)}` });
}

function courseLabLink(lang, course, query, label, analyticsEvent, analyticsStep) {
  const tracking = analyticsEvent ? ` data-analytics-event="${eh(analyticsEvent)}" data-analytics-lesson="${eh(analyticsStep)}"` : '';
  return `<a class="lab-link prominent" href="${eh(labPath(lang) + query)}" target="_blank" rel="noopener"${tracking}>${eh(label)} <span class="course-new-tab">(${eh(course.newTab)})</span></a>`;
}

function courseTable(columns, rows) {
  return `<table><thead><tr>${columns.map(label => `<th scope="col">${eh(label)}</th>`).join('')}</tr></thead>
    <tbody>${rows.map(([label, value]) => `<tr><th scope="row">${eh(label)}</th><td>${eh(value)}</td></tr>`).join('')}</tbody></table>`;
}

function courseAssemblySection(lang, course, { query, diagram: diagramFile, width, height }, analyticsEvent) {
  const exercise = course.assembly;
  const diagram = labAsset(lang === 'en' ? 'en-' + diagramFile : diagramFile);
  const wiring = exercise.wiringStages
    ? exercise.wiringStages.map(({ title, check, rows }) => `<h5>${eh(title)}</h5><p>${eh(check)}</p>${courseTable(exercise.wireColumns, rows)}`).join('\n    ')
    : courseTable(exercise.wireColumns, exercise.wiring);
  return `<section class="course-assembly" aria-labelledby="assembly-heading">
    <h3 id="assembly-heading">${eh(exercise.title)}</h3>
    <p>${eh(exercise.lead)}</p>
    <div class="detail-actions">${courseLabLink(lang, course, query, exercise.button, analyticsEvent, 'workbench')}</div>
    <figure class="course-schematic">
      <a href="${diagram}" target="_blank" rel="noopener" aria-label="${eh(exercise.diagramLink)} (${eh(course.newTab)})"><img src="${diagram}" width="${width}" height="${height}" loading="lazy" alt="${eh(exercise.diagram)}"></a>
      <figcaption><a href="${diagram}" target="_blank" rel="noopener">${eh(exercise.diagramLink)} (${eh(course.newTab)})</a></figcaption>
    </figure>
    <h4>${eh(exercise.partsHeading)}</h4>
    <p>${eh(exercise.placement)}</p>
    ${courseTable(exercise.partColumns, exercise.parts)}
    <h4>${eh(exercise.wiringHeading)}</h4>
    <p>${eh(exercise.branching)}</p>
    ${wiring}
    <p>${eh(exercise.probe)}</p>
    <p>${eh(exercise.run)}</p>
  </section>`;
}

function coursePage(lang, { key, parent, path, copy, ids, examples, assembly, analyticsEvent, hasCourseMetadata }) {
  const course = { ...radioCourse[lang], ...copy[lang] };
  const prior = courseCatalog.find(item => item.key === parent);
  const followup = courseCatalog.find(item => item.parent === key);
  const crumbs = [[course.menu, coursesPath(lang)], ...(prior ? [[prior.copy[lang].title, prior.path(lang)]] : []), [course.title, path(lang)]];
  const breadcrumbs = hasCourseMetadata ? {
    '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: crumbs.map(([name, href], i) => ({ '@type': 'ListItem', position: i + 1, name, item: origin + href }))
  } : undefined;
  const shareImage = hasCourseMetadata ? { src: labAsset(lang === 'en' ? 'en-' + assembly.diagram : assembly.diagram), width: assembly.width, height: assembly.height, alt: course.assembly.diagram } : undefined;
  return shell({ lang, path, title: course.title, description: course.intro,
    shareImage, structuredData: breadcrumbs, module: 'share.mjs', current: 'course', content: `
<main class="lesson-main course-main" id="main-content">
  <header class="lesson-hero">
    <a href="${coursesPath(lang)}">${eh(course.menu)}</a>
    ${prior ? `<span aria-hidden="true"> / </span><a href="${prior.path(lang)}">${eh(prior.copy[lang].title)}</a>` : ''}
    <h1>${eh(course.title)}</h1><p>${eh(course.intro)}</p>
    <div class="detail-actions">${callToAction('#' + ids[0], course.start, 'prominent')}
      ${shareButton(path(lang), course.share, course.title)}
      ${followup ? callToAction(followup.path(lang), followup.copy[lang].title) : ''}</div>
  </header>
  <p>${eh(course.preparation)} <a href="${tutorialPath(lang)}">${eh(tutorial[lang].title)}</a></p>
  <p class="dim">${eh(course.scaled)}</p>
  <nav class="tutorial-contents" id="modules" aria-labelledby="module-list-heading">
    <h2 id="module-list-heading">${eh(course.contents)}</h2>
    <ol>${course.modules.map(({ title }, index) => `<li><a href="#${ids[index]}">${eh(title)}</a></li>`).join('')}</ol>
  </nav>
  ${course.modules.map(({ title, goal, steps, target, check, note, example, exercises }, index) => {
    const id = ids[index];
    const slug = examples[index];
    return `<section class="lab-panel lesson-content course-module" id="${id}" aria-labelledby="${id}-heading">
    <h2 id="${id}-heading">${index + 1}. ${eh(title)}</h2>
    <p>${eh(goal)}</p>
    <div class="detail-actions">${courseLabLink(lang, course, '?circuit=' + slug, example ?? course.open, analyticsEvent, id)}
      <a href="${articlePath(lang, slug)}">${eh(strings[lang].article)}</a></div>
    <h3>${eh(course.steps)}</h3>
    <ol class="tutorial-instructions">${steps.map(step => `<li>${eh(step)}</li>`).join('')}</ol>
    <h3>${eh(course.target)}</h3><p>${eh(target)}</p>
    ${exercises ? `<ul class="course-exercises">${exercises.map(({ slug: exerciseSlug, label, instruction, target: labTarget }) => `<li>${courseLabLink(lang, course, '?circuit=' + exerciseSlug, label, analyticsEvent, exerciseSlug)}<p>${eh(instruction)}</p><p>${eh(labTarget)}</p></li>`).join('')}</ul>` : ''}
    ${note ? `<p class="dim">${eh(note)}</p>` : ''}
    ${id === 'assembly' ? courseAssemblySection(lang, course, assembly, analyticsEvent) : ''}
    <h3>${eh(course.check)}</h3><p>${eh(check)}</p>
    <div class="course-module-links">
      ${index > 0 ? `<a href="#${ids[index - 1]}">${eh(course.previous)}</a>` : ''}
      <a href="#modules">${eh(course.contents)}</a>
      <a href="#${ids[index + 1] ?? 'finish'}">${eh(index + 1 < course.modules.length ? course.next : course.finish)}</a>
    </div>
  </section>`;
  }).join('')}
  <section class="lab-panel lesson-content course-module" id="finish">
    <h2>${eh(course.finish)}</h2><p>${eh(course.result)}</p>
  </section>
</main>
${shareDialog(lang)}` });
}

function privacy(lang) {
  const c = copy[lang];
  return shell({ lang, path: privacyPath, title: c.privacy, description: c.privacyText, noindex: true, content: `
<main id="main-content" class="lesson-main">
  <div class="lesson-hero"><h1>${eh(c.privacy)}</h1></div>
  <article class="lab-panel lesson-content"><p>${eh(c.privacyText)}</p><p>${eh(c.analyticsText)}</p><p><a href="https://policies.google.com/technologies/partner-sites">${eh(c.analyticsLink)}</a></p></article>
</main>` });
}

function searchEntries(lang) {
  const c = copy[lang];
  const t = strings[lang];
  const m = meterStrings[lang];
  const missionCopy = missionStrings[lang];
  const guide = tutorial[lang];
  const entries = [];
  const add = (key, kind, url, title, description, extra = []) =>
    entries.push({ key, kind, lang, url, title, description, body: extra.flat(Infinity).filter(Boolean).join(' ') });
  add('home', 'page', pagePath(lang), c.homeTitle, c.homeText, [c.headline, c.practiceText, c.description]);
  add('lab', 'page', labPath(lang), t.app, t.heading, [
    t.new, t.open, t.save, t.import, t.export, t.parts, t.wire, t.fit, t.signHelp,
    t.battery, t.resistor, t.capacitor, t.inductor, t.generator, t.diode, t.zener, t.led,
    t.switch, t.changeover, t.relay, t.ground, t.npn, t.pnp, t.mosfet,
    ...integratedTypes.map(type => t[type]), ...boardTypes.map(type => t[type]),
    m.title, m.practice, Object.values(m.modes), scopeStrings[lang].title, sketchStrings[lang].editor, workspaceStrings[lang].fullscreen
  ]);
  add('articles', 'page', lessonsPath(lang), c.collectionTitle, c.listDescription, [c.articleIndex]);
  add('troubleshooting', 'page', troubleshootingPath(lang), missionCopy.title, missionCopy.intro, [missionCopy.catalog]);
  add('tutorial', 'guide', tutorialPath(lang), guide.title, guide.intro, [guide.cta]);
  const { menu, indexIntro } = radioCourse[lang];
  add('courses', 'page', coursesPath(lang), menu, indexIntro);
  for (const { key, path, copy, ids } of courseCatalog) {
    const course = copy[lang];
    add(`${key}-course`, 'course', path(lang), course.title, course.intro,
      [course.preparation, course.modules.map(({ title, goal }) => [title, goal]), course.result]);
    for (const [index, { title, goal, steps, target }] of course.modules.entries()) {
      add(`${key}-course:${index}`, 'module', `${path(lang)}#${ids[index]}`, title, goal,
        [course.title, steps, target]);
    }
  }
  add('privacy', 'page', privacyPath(lang), c.privacy, c.privacyText, [c.analyticsText, c.preference]);
  for (const [number, [id, title, instructions, figures]] of guide.steps.entries()) {
    add(`guide:${number}`, 'guide', `${tutorialPath(lang)}#${id}`, title, instructions[0], [
      guide.title, instructions.slice(1), figures.map(([, caption]) => caption)
    ]);
  }
  for (const [id, title, , steps, , caption] of advancedTutorial[lang].topics) {
    add(`guide:${id}`, 'guide', `${tutorialPath(lang)}#guide-${id}`, title, steps[0], [
      advancedTutorial[lang].title, steps.slice(1), caption || ''
    ]);
  }
  for (const lesson of templates) {
    const [title, description, explanation, experiment] = lesson[lang];
    const alias = lesson.slug === 'power-supply-12v' ? 'adaptor adapter 12 volt' : '';
    add(`article:${lesson.slug}`, 'article', articlePath(lang, lesson.slug), title, description, [explanation, experiment, lesson.readings, lesson.timing?.[lang], alias]);
    add(`example:${lesson.slug}`, 'example', examplePath(lang, lesson.slug), title, description, [experiment, lesson.slug, alias]);
  }
  for (const lesson of meterLessons) {
    const { title, step } = lesson[lang];
    add(`meter:${lesson.mode}`, 'exercise', `${labPath(lang)}#meter-practice-${lesson.mode}`, title, step, [m.practice, m.modes[lesson.mode]]);
  }
  for (const mission of missions) {
    const [title, symptom, healthy] = missionText(mission, lang);
    add(`mission:${mission.id}`, 'mission', `${troubleshootingPath(lang)}#mission-${mission.id}`, title, symptom, [missionCopy.title, healthy]);
  }
  return entries;
}

assets.push(['search-index.json', Buffer.from(JSON.stringify(['en', 'id'].flatMap(searchEntries)))]);
const digest = createHash('sha256');
for (const [file, bytes] of assets) digest.update(file).update(bytes);
const version = digest.digest('hex').slice(0, 12);

const pages = new Map([['/', home('en')]]);
for (const lang of ['en', 'id']) {
  pages.set(pagePath(lang), home(lang));
  pages.set(labPath(lang), lab(lang));
  pages.set(troubleshootingPath(lang), lab(lang, { troubleshooting: true }));
  pages.set(lessonsPath(lang), lessonIndex(lang));
  pages.set(privacyPath(lang), privacy(lang));
  pages.set(tutorialPath(lang), tutorialPage(lang));
  pages.set(coursesPath(lang), coursesPage(lang));
  for (const course of courseCatalog) pages.set(course.path(lang), coursePage(lang, course));
  for (const lesson of templates) {
    pages.set(articlePath(lang, lesson.slug), lessonPage(lang, lesson));
    pages.set(examplePath(lang, lesson.slug), lab(lang, { lesson }));
  }
}
const pageFamilies = [pagePath, labPath, troubleshootingPath, lessonsPath, tutorialPath, coursesPath, ...courseCatalog.map(course => course.path),
  ...templates.flatMap(({ slug }) => [lang => articlePath(lang, slug), lang => examplePath(lang, slug)])];
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${pageFamilies.flatMap(path => ['en', 'id'].map(lang => `  <url><loc>${origin}${path(lang)}</loc>${alternateEntries(lang, path).map(({ locale, url }) => `<xhtml:link rel="alternate" hreflang="${locale}" href="${url}"/>`).join('')}</url>`)).join('\n')}
</urlset>
`;
const notFound = shell({ lang: 'en', path: () => '/404.html', title: 'Page not found', description: 'Return to the ECSchema lab or circuit articles.', noindex: true, content: `
<main class="lesson-main" id="main-content"><div class="lesson-hero"><h1>Page not found</h1><p>This address may have changed.</p><div class="detail-actions">${callToAction(labPath('id'), 'Buka lab dalam Bahasa Indonesia', 'prominent')} ${callToAction(labPath('en'), 'Open the lab in English')}</div></div></main>` });

// The Pages project serves the checked-in static output directly.
await mkdir(output, { recursive: true });
for (const old of ['assets', 'lab-assets', 'script.js', 'styles.css', 'README.md']) await rm(join(output, old), { recursive: true, force: true });
for (const [route, html] of pages) {
  const path = assetPath(`${route}index.html`);
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, html.replace(/^[ \t]+$/gm, ''));
}
for (const [name, bytes] of assets) {
  const path = assetPath(labAsset(name));
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, bytes);
}
for (const file of ['favicon.svg', 'robots.txt']) await writeFile(join(output, file), await assetBytes(join(root, file)));
await writeFile(join(output, 'sitemap.xml'), sitemap);
await writeFile(join(output, '404.html'), notFound);
await writeFile(join(output, '_redirects'), '/lab /en/lab/ 302\n/lab/ /en/lab/ 302\n');
await writeFile(join(output, '_headers'), '/lab-assets/*\n  Cache-Control: public, max-age=31536000, immutable\n');
console.log(`Built ${pages.size + 1} pages and ${assets.length} fingerprinted lab assets (${version}).`);
