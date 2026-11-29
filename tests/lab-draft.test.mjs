import assert from 'node:assert/strict';
import test from 'node:test';
import { clearDraft, readDraft, writeDraft } from '../lab-assets/lab-draft.mjs';
import { templateCircuit } from '../lab-assets/templates.mjs';

test('the local draft restores circuit edits and stays separate from saved circuits and other locales', () => {
  const values = new Map();
  const storage = { getItem: key => values.get(key), setItem: (key, value) => values.set(key, value), removeItem: key => values.delete(key) };
  const circuit = templateCircuit('ohms-law', 'en');
  circuit.components.find(item => item.id === 'R1').ohms = 2000;
  const draft = writeDraft(storage, 'en', { circuit, lesson: 'ohms-law', meterOpen: true, scopeOpen: false });
  assert.deepEqual(readDraft(storage, 'en'), draft);
  assert.equal(readDraft(storage, 'id'), null);
  clearDraft(storage, 'en', 'another-circuit');
  assert.deepEqual(readDraft(storage, 'en'), draft);
  clearDraft(storage, 'en', circuit.id);
  assert.equal(values.size, 0);
});

test('an invalid or inaccessible draft does not block the lab', () => {
  assert.equal(readDraft({ getItem: () => '{' }, 'en'), null);
  assert.equal(readDraft({ getItem: () => '{"lesson":null,"circuit":{}}' }, 'en'), null);
  assert.equal(readDraft({ getItem() { throw new Error('storage blocked'); } }, 'en'), null);
});
