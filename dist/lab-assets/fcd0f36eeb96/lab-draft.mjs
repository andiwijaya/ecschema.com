import { validateCircuit } from './model.mjs';

const draftKey = language => `ecschema.lab.draft.v1.${language}`;

export function readDraft(storage, language) {
  try {
    const value = JSON.parse(storage.getItem(draftKey(language)) ?? 'null');
    if (!value || (value.lesson !== null && typeof value.lesson !== 'string')) return null;
    return {
      circuit: validateCircuit(value.circuit), lesson: value.lesson,
      meterOpen: value.meterOpen === true, scopeOpen: value.scopeOpen === true
    };
  } catch { return null; }
}

export function writeDraft(storage, language, { circuit, lesson, meterOpen, scopeOpen }) {
  const draft = { circuit: validateCircuit(circuit), lesson, meterOpen, scopeOpen };
  storage.setItem(draftKey(language), JSON.stringify(draft));
  return draft;
}

export function clearDraft(storage, language, circuitId) {
  if (readDraft(storage, language)?.circuit.id === circuitId) storage.removeItem(draftKey(language));
}
