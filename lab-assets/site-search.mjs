import { findMatches, normalizeQuery, prepareSearch } from './search-query.mjs';

const locale = document.documentElement.lang === 'id' ? 'id' : 'en';
const message = locale === 'id' ? {
  prompt: 'Masukkan minimal dua karakter untuk mencari.',
  loading: 'Memuat pencarian…',
  empty: query => `Tidak ada hasil untuk “${query}”.`,
  count: count => `${count} hasil`,
  error: 'Pencarian belum bisa dimuat.',
  retry: 'Coba lagi',
  kinds: { page: 'Halaman', article: 'Artikel', example: 'Contoh lab', guide: 'Panduan', exercise: 'Latihan multimeter', mission: 'Misi troubleshooting' }
} : {
  prompt: 'Enter at least two characters to search.',
  loading: 'Loading search…',
  empty: query => `No results for “${query}”.`,
  count: count => `${count} ${count === 1 ? 'result' : 'results'}`,
  error: 'Search could not load.',
  retry: 'Try again',
  kinds: { page: 'Page', article: 'Article', example: 'Lab example', guide: 'Guide', exercise: 'Multimeter practice', mission: 'Troubleshooting mission' }
};

const triggers = document.querySelectorAll('.site-search-trigger');
const dialog = document.querySelector('#site-search');
const form = dialog.querySelector('#site-search-form');
const input = dialog.querySelector('#site-search-query');
const results = dialog.querySelector('#site-search-results');
const status = dialog.querySelector('#site-search-status');
const retry = dialog.querySelector('.site-search-retry');
let request;
let revision = 0;

function loadIndex() {
  request ??= fetch(new URL('./search-index.json', import.meta.url)).then(response => {
    if (!response.ok) throw new Error('Search index unavailable');
    return response.json();
  }).then(prepareSearch).catch(error => {
    request = undefined;
    throw error;
  });
  return request;
}

function resultItem(entry) {
  const row = document.createElement('li');
  const link = document.createElement('a');
  const title = document.createElement('span');
  const category = document.createElement('span');
  const description = document.createElement('p');
  link.href = entry.url;
  title.lang = entry.lang;
  title.className = 'site-search-result-title';
  title.textContent = entry.title;
  category.className = 'site-search-result-kind';
  category.textContent = message.kinds[entry.kind] + (entry.lang === locale ? '' : ` · ${entry.lang.toUpperCase()}`);
  description.lang = entry.lang;
  description.textContent = entry.description;
  link.append(title, category, description);
  row.append(link);
  return row;
}

async function update() {
  const current = ++revision;
  const query = input.value.trim();
  retry.hidden = true;
  results.replaceChildren();
  if (normalizeQuery(query).length < 2) {
    status.textContent = message.prompt;
    return;
  }
  status.textContent = message.loading;
  try {
    const index = await loadIndex();
    if (current !== revision || !dialog.open) return;
    const matches = findMatches(index, query, locale);
    status.textContent = matches.length ? message.count(matches.length) : message.empty(query);
    results.replaceChildren(...matches.map(resultItem));
  } catch {
    if (current !== revision || !dialog.open) return;
    status.textContent = message.error;
    retry.hidden = false;
  }
}

retry.textContent = message.retry;
retry.addEventListener('click', () => { input.focus(); update(); });
for (const trigger of triggers) trigger.addEventListener('click', () => {
  dialog.showModal();
  input.focus();
  loadIndex().catch(() => {});
  update();
});
dialog.addEventListener('close', () => { revision++; });
dialog.addEventListener('keydown', event => {
  if (event.key !== 'Escape' || event.isComposing) return;
  event.preventDefault();
  dialog.close();
});
input.addEventListener('input', update);
input.addEventListener('keydown', event => {
  if (event.key !== 'ArrowDown' || event.isComposing) return;
  const first = results.querySelector('a');
  if (!first) return;
  event.preventDefault();
  first.focus();
});
form.addEventListener('submit', event => {
  event.preventDefault();
  results.querySelector('a')?.click();
});
results.addEventListener('click', event => {
  if (!event.target.closest('a') || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  dialog.close();
});
