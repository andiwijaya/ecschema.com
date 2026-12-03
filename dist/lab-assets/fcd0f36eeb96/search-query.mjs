const stopWords = new Set(['a', 'an', 'and', 'at', 'by', 'for', 'in', 'of', 'on', 'the', 'to', 'with', 'apa', 'dan', 'di', 'dengan', 'ke', 'pada', 'untuk', 'yang']);

export function normalizeQuery(value) {
  return value.normalize('NFKD').toLowerCase()
    .replace(/\p{M}/gu, '')
    .replace(/[’']/g, '')
    .replace(/[µμ]/g, 'u')
    .replace(/ω/g, 'ohm')
    .replace(/(\d)(?=[a-z])/g, '$1 ')
    .replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
}

const words = text => new Set(text ? text.split(' ') : []);

export function prepareSearch(entries) {
  return entries.map(entry => {
    const title = normalizeQuery(entry.title);
    const description = normalizeQuery(entry.description);
    return { entry, title, description, fields: [words(title), words(description), words(normalizeQuery(entry.body))] };
  });
}

function wordScore(fields, term) {
  const exact = [12, 6, 2];
  const prefix = [8, 4, 1];
  for (const [index, field] of fields.entries()) {
    if (field.has(term)) return exact[index];
    if (term.length >= 3) {
      for (const word of field) if (word.startsWith(term)) return prefix[index];
    }
  }
  return 0;
}

export function findMatches(index, input, locale) {
  const query = normalizeQuery(input);
  if (query.length < 2) return [];
  const all = [...words(query)];
  const meaningful = all.filter(word => !stopWords.has(word));
  const terms = meaningful.length ? meaningful : all;
  const best = new Map();
  for (const { entry, title, description, fields } of index) {
    const scores = terms.map(term => wordScore(fields, term));
    if (scores.includes(0)) continue;
    const phrase = title === query ? 44 : title.startsWith(query) ? 24 : title.includes(query) ? 15 : description.includes(query) ? 5 : 0;
    const local = entry.lang === locale;
    const score = phrase + scores.reduce((sum, next) => sum + next, 0) + Number(local);
    const previous = best.get(entry.key);
    if (!previous || (local && !previous.local) || (local === previous.local && score > previous.score)) {
      best.set(entry.key, { entry, score, local });
    }
  }
  return [...best.values()].sort((a, b) => b.score - a.score || a.entry.title.localeCompare(b.entry.title, locale)).map(({ entry }) => entry);
}
