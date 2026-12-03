import { findMatches, normalizeQuery, prepareSearch } from './search-query.mjs';

const locale = document.documentElement.lang === 'id' ? 'id' : 'en';
const message = locale === 'id' ? {
  prompt: 'Masukkan minimal dua karakter untuk mencari.',
  loading: 'Memuat pencarian…',
  empty: query => `Tidak ada hasil untuk “${query}”.`,
  count: count => `${count} hasil`,
  error: 'Pencarian belum bisa dimuat.',
  retry: 'Coba lagi',
  kinds: { page: 'Halaman', course: 'Kursus', module: 'Modul kursus', article: 'Artikel', example: 'Contoh lab', guide: 'Panduan', exercise: 'Latihan multimeter', mission: 'Misi troubleshooting' }
} : {
  prompt: 'Enter at least two characters to search.',
  loading: 'Loading search…',
  empty: query => `No results for “${query}”.`,
  count: count => `${count} ${count === 1 ? 'result' : 'results'}`,
  error: 'Search could not load.',
  retry: 'Try again',
  kinds: { page: 'Page', course: 'Course', module: 'Course module', article: 'Article', example: 'Lab example', guide: 'Guide', exercise: 'Multimeter practice', mission: 'Troubleshooting mission' }
};

let request;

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

function bindSearch(form, surface, isVisible, prepare = () => {}) {
  const input = form.querySelector('.site-search-query');
  const results = surface.querySelector('.site-search-results');
  const status = surface.querySelector('.site-search-status');
  const retry = surface.querySelector('.site-search-retry');
  let revision = 0;
  const hasQuery = () => normalizeQuery(input.value).length >= 2;

  async function update(submitted = false) {
    const current = ++revision;
    const query = input.value.trim();
    const searchable = hasQuery();
    prepare(submitted || searchable);
    retry.hidden = true;
    results.replaceChildren();
    if (!searchable) {
      status.textContent = message.prompt;
      return;
    }
    status.textContent = message.loading;
    try {
      const index = await loadIndex();
      if (current !== revision || !isVisible()) return;
      const matches = findMatches(index, query, locale);
      status.textContent = matches.length ? message.count(matches.length) : message.empty(query);
      results.replaceChildren(...matches.map(resultItem));
      if (submitted) results.querySelector('a')?.click();
    } catch {
      if (current !== revision || !isVisible()) return;
      status.textContent = message.error;
      retry.hidden = false;
    }
  }

  retry.textContent = message.retry;
  retry.addEventListener('click', () => { input.focus(); update(); });
  input.addEventListener('input', event => {
    if (!event.isComposing) update();
  });
  input.addEventListener('keydown', event => {
    if (event.key !== 'ArrowDown' || event.isComposing || !isVisible()) return;
    const first = results.querySelector('a');
    if (!first) return;
    event.preventDefault();
    first.focus();
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    update(true);
  });
  return { input, results, hasQuery, update, cancel: () => { revision++; } };
}

const dialog = document.querySelector('#site-search');
const modal = bindSearch(dialog.querySelector('#site-search-form'), dialog, () => dialog.open);
for (const trigger of document.querySelectorAll('.site-search-trigger')) trigger.addEventListener('click', () => {
  dialog.showModal();
  modal.input.focus();
  loadIndex().catch(() => {});
  modal.update();
});
dialog.addEventListener('close', modal.cancel);
dialog.addEventListener('keydown', event => {
  if (event.key !== 'Escape' || event.isComposing) return;
  event.preventDefault();
  dialog.close();
});
modal.results.addEventListener('click', event => {
  if (!event.target.closest('a') || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  dialog.close();
});

const header = document.querySelector('.site-header-search');
if (header) {
  const panel = header.querySelector('.site-search-panel');
  const search = bindSearch(header.querySelector('form'), panel, () => !panel.hidden, show => { panel.hidden = !show; });
  const dismiss = () => {
    panel.hidden = true;
    search.cancel();
  };
  search.input.addEventListener('focus', () => {
    if (panel.hidden && search.hasQuery()) search.update();
  });
  header.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || event.isComposing || panel.hidden) return;
    event.preventDefault();
    search.input.focus();
    dismiss();
  });
  for (const eventName of ['pointerdown', 'focusin']) {
    document.addEventListener(eventName, event => {
      if (!panel.hidden && !header.contains(event.target)) dismiss();
    });
  }
}
