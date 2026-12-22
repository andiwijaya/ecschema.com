import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { runInNewContext } from 'node:vm';

const loadScript = filename => readFileSync(new URL(`../lab-assets/${filename}`, import.meta.url), 'utf8');
const analytics = loadScript('analytics.js');
const sharing = loadScript('share.mjs');
const eventNames = ['tutorial_promo_click', 'tutorial_lab_open'];

function control(fields = {}) {
  const listeners = new Map();
  return {
    children: [],
    addEventListener(event, callback) { listeners.set(event, callback); },
    append(child) { this.children.push(child); },
    setAttribute() {},
    focus() {},
    click(event) { return listeners.get('click')?.(event); },
    ...fields
  };
}

function analyticsFixture({ lang = 'id', host = 'ecschema.com', choice = null, extraLinks = [], pathname } = {}) {
  const window = {};
  const head = control();
  const body = control();
  const preferences = control();
  const paths = [`/${lang}/tutorial/`, `/${lang}/lab/?circuit=ohms-law`];
  const origin = `https://${host}`;
  const links = eventNames.map((name, index) => control({ href: origin + paths[index], dataset: { analyticsEvent: name } }));
  for (const fields of extraLinks) links.push(control(fields));
  const destinations = [];
  const deadlines = new Set();
  const listeners = new Map();
  runInNewContext(analytics, {
    window,
    document: {
      documentElement: { lang }, body, head, cookie: '',
      addEventListener: (name, callback) => listeners.set(name, callback),
      createElement: () => control({ querySelector() { return this.children[1]; } }),
      querySelectorAll: selector => selector === '[data-analytics-preferences]' ? [preferences] : links
    },
    location: { hostname: host, origin, pathname: pathname ?? paths[0], assign: href => destinations.push(href) },
    localStorage: { getItem: () => choice, setItem: (_, value) => { choice = value; } },
    setTimeout(callback, ms) { assert.equal(ms, 400); deadlines.add(callback); return callback; },
    clearTimeout(callback) { deadlines.delete(callback); }
  });
  return {
    head, links, choice: () => choice, destinations,
    choose(index) { preferences.click(); body.children[0].children[index].click(); },
    queue: () => (window.dataLayer ?? []).map(entry => Array.from(entry)),
    emit: (name, detail) => listeners.get(name)?.({ detail }),
    disabled: () => window['ga-disable-G-KVN9J2VWMX'],
    expire() { for (const callback of deadlines) callback(); }
  };
}

test('solar article and lab events honor consent and share only localized allowed parameters', () => {
  const article = analyticsFixture({ pathname: '/id/circuits/solar-battery-charger/',
    extraLinks: [{ target: '_blank', dataset: { analyticsEvent: 'solar_charger_lab_open' } }] });
  article.emit('ecschema-solar-share', 'copy_link');
  click(article.links[2]);
  assert.equal(article.queue().length, 0);
  article.choose(1);
  article.emit('ecschema-solar-share', 'manual_attempt');
  article.emit('ecschema-solar-share', 'copy_link');
  article.emit('ecschema-solar-complete');
  click(article.links[2]);
  article.choose(2);
  article.emit('ecschema-solar-share', 'native_share');
  const lab = analyticsFixture({ lang: 'en', choice: 'yes', pathname: '/en/lab/' });
  lab.emit('ecschema-solar-complete');
  lab.emit('ecschema-solar-share', 'copy_link');
  lab.choose(2);
  lab.emit('ecschema-solar-complete');
  const shared = analyticsFixture({ lang: 'id', choice: 'yes', pathname: '/id/lab/solar-battery-charger/' });
  shared.emit('ecschema-solar-complete');
  assert.equal(shared.queue().filter(([verb, name]) => verb === 'event' && name === 'solar_charge_complete').length, 1);
  const events = [...article.queue(), ...lab.queue()].filter(([verb]) => verb === 'event');
  assert.deepEqual(JSON.parse(JSON.stringify(events)), [
    ['event', 'share', { item_id: 'solar-battery-charger', content_type: 'article', method: 'copy_link', content_locale: 'id' }],
    ['event', 'solar_charger_lab_open', { circuit_id: 'solar-battery-charger', content_locale: 'id' }],
    ['event', 'solar_charge_complete', { circuit_id: 'solar-battery-charger', content_locale: 'en' }]
  ]);
});

function click(link, options) {
  const event = { button: 0, preventDefault() { this.defaultPrevented = true; }, ...options };
  link.click(event);
  return event.defaultPrevented;
}

test('tutorial analytics waits for production consent and honors a withdrawal immediately', () => {
  const qa = analyticsFixture();
  assert.equal(qa.head.children.length, 0);
  assert.equal(click(qa.links[0]), undefined);
  qa.choose(2);
  assert.equal(qa.choice(), 'no');
  assert.equal(click(qa.links[1]), undefined);
  assert.equal(qa.queue().length, 0);
  qa.choose(1);
  assert.equal(qa.choice(), 'yes');
  assert.equal(qa.head.children.length, 1);
  assert.match(qa.head.children[0].src, /gtag\/js\?id=G-KVN9J2VWMX$/);
  assert.equal(qa.queue()[1][2].page_location, 'https://ecschema.com/id/tutorial/');
  assert.equal(click(qa.links[0], { ctrlKey: true }), undefined);
  assert.equal(qa.queue()[2][1], 'tutorial_promo_click');
  assert.equal(qa.queue()[2][2].tutorial_locale, 'id');
  qa.choose(2);
  assert.equal(qa.disabled(), true);
  assert.equal(click(qa.links[1]), undefined);
  assert.equal(qa.queue().length, 3);
  const preview = analyticsFixture({ host: 'ecschema-com.pages.dev', choice: 'yes' });
  assert.equal(click(preview.links[0]), undefined);
  assert.equal(preview.queue().length, 0);
  assert.equal(preview.head.children.length, 0);
});

test('class AB lab clicks are consent gated and report only known lessons', () => {
  const name = 'class_ab_lab_open';
  const qa = analyticsFixture({ lang: 'en', extraLinks: ['bias', 'workbench', 'unrecognized'].map(lesson => ({
    target: '_blank', dataset: { analyticsEvent: name, analyticsLesson: lesson }
  })) });
  assert.equal(click(qa.links[2]), undefined);
  assert.equal(qa.queue().length, 0);
  qa.choose(1);
  assert.equal(click(qa.links[2]), undefined);
  assert.equal(click(qa.links[3]), undefined);
  assert.equal(click(qa.links[4]), undefined);
  const events = qa.queue().filter(([verb]) => verb === 'event');
  assert.deepEqual(JSON.parse(JSON.stringify(events)), [
    ['event', name, { course_locale: 'en', lesson_id: 'bias' }],
    ['event', name, { course_locale: 'en', lesson_id: 'workbench' }]
  ]);
  assert.equal(qa.destinations.length, 0);
  qa.choose(2);
  click(qa.links[2]);
  assert.equal(qa.queue().filter(([verb]) => verb === 'event').length, 2);
});

test('sound system lab opens use the same consent gate and allow the assembly and fault IDs', () => {
  const name = 'sound_system_lab_open';
  const qa = analyticsFixture({ extraLinks: ['tone-bypass', 'sound-system-tone-fault', 'workbench', 'unknown'].map(lesson => ({
    target: '_blank', dataset: { analyticsEvent: name, analyticsLesson: lesson }
  })) });
  click(qa.links[2]);
  assert.equal(qa.queue().length, 0);
  qa.choose(1);
  for (const link of qa.links.slice(2)) click(link);
  assert.deepEqual(JSON.parse(JSON.stringify(qa.queue().filter(([verb]) => verb === 'event'))), [
    ['event', name, { course_locale: 'id', lesson_id: 'tone-bypass' }],
    ['event', name, { course_locale: 'id', lesson_id: 'sound-system-tone-fault' }],
    ['event', name, { course_locale: 'id', lesson_id: 'workbench' }]
  ]);
});

test('each same-tab tutorial CTA queues its event before following the link once', () => {
  const qa = analyticsFixture({ lang: 'en', choice: 'yes' });
  for (const [index, name] of eventNames.entries()) {
    assert.equal(click(qa.links[index]), true);
    assert.equal(qa.destinations.length, index);
    const [command, queuedName, params] = qa.queue().at(-1);
    assert.equal(command, 'event');
    assert.equal(queuedName, name);
    assert.equal(params.tutorial_locale, 'en');
    assert.equal(params.event_timeout, 350);
    if (index === 0) params.event_callback();
    qa.expire();
    params.event_callback();
    assert.equal(qa.destinations.length, index + 1);
    assert.equal(qa.destinations[index], qa.links[index].href);
  }
  assert.equal(qa.queue().filter(([command]) => command === 'event').length, eventNames.length);
});

test('the tutorial share dialog copies the localized URL or selects it when clipboard is unavailable', async () => {
  for (const lang of ['id', 'en']) {
    const origin = 'https://ecschema.com';
    const route = `/${lang}/tutorial/`;
    let selections = 0;
    let focused = false;
    let opened = false;
    const writes = [];
    const input = { select() { selections++; }, focus() { focused = true; } };
    const status = {};
    const copy = control({ dataset: { success: 'Copied', fallback: 'Copy manually' } });
    const native = control();
    const trigger = control({ dataset: { share: route } });
    const navigator = { clipboard: { async writeText(value) { writes.push(value); } } };
    const parts = { input, '[role=status]': status, '[data-copy]': copy, '[data-native]': native };
    const dialog = { querySelector: selector => parts[selector], showModal() { opened = true; } };
    runInNewContext(sharing, {
      navigator,
      location: { origin, pathname: route },
      document: { title: 'Tutorial', querySelector: () => dialog, querySelectorAll: () => [trigger] },
      URL
    });
    trigger.click();
    assert.equal(opened, true);
    assert.equal(native.hidden, true);
    assert.equal(input.value, origin + route);
    await copy.click();
    assert.deepEqual(writes, [origin + route]);
    assert.equal(status.textContent, 'Copied');
    navigator.clipboard.writeText = async () => { throw new Error('Clipboard unavailable'); };
    await copy.click();
    assert.equal(status.textContent, 'Copy manually');
    assert.equal(focused, true);
    assert.equal(selections, 2);
  }
});
