import { describe, it, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { loadHistory, saveToHistory, removeFromHistory, clearHistory } from '../src/lib/history.js';

function createMockStorage({ maxBytes = Infinity } = {}) {
  const store = new Map();
  return {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => {
      if (String(v).length > maxBytes) {
        throw new Error('QuotaExceededError');
      }
      store.set(k, String(v));
    },
    removeItem: (k) => store.delete(k),
  };
}

describe('history.js - Photo History & Quota Protection', () => {
  const originalStorage = globalThis.localStorage;

  beforeEach(() => {
    globalThis.localStorage = createMockStorage();
  });

  afterEach(() => {
    globalThis.localStorage = originalStorage;
  });

  it('migrates legacy v1 autofit_history key when v2 is empty', () => {
    globalThis.localStorage.setItem('autofit_history', JSON.stringify([{ id: '1', name: 'old.jpg' }]));
    const loaded = loadHistory();
    assert.equal(loaded.length, 1);
    assert.equal(loaded[0].name, 'old.jpg');
    assert.equal(globalThis.localStorage.getItem('autofit_history'), null);
  });

  it('deduplicates by id/name, caps at 12 items, and supports removal/clear', () => {
    for (let i = 1; i <= 15; i++) {
      saveToHistory({ id: `id-${i}`, name: `photo-${i}.jpg`, dataUrl: 'x' });
    }
    const list = loadHistory();
    assert.equal(list.length, 12);
    assert.equal(list[0].id, 'id-15');

    const afterRemove = removeFromHistory('id-15');
    assert.equal(afterRemove.length, 11);
    assert.ok(!afterRemove.some((x) => x.id === 'id-15'));

    assert.deepEqual(clearHistory(), []);
    assert.deepEqual(loadHistory(), []);
  });

  it('evicts oldest items when localStorage quota is exceeded', () => {
    globalThis.localStorage = createMockStorage({ maxBytes: 180 });
    saveToHistory({ id: '1', name: 'a.jpg', dataUrl: 'x'.repeat(30) });
    saveToHistory({ id: '2', name: 'b.jpg', dataUrl: 'y'.repeat(30) });
    const list = saveToHistory({ id: '3', name: 'c.jpg', dataUrl: 'z'.repeat(30) });

    assert.ok(list.length < 3);
    assert.equal(list[0].id, '3');
  });
});
