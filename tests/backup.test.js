import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  exportShopBackupData,
  parseAndValidateBackup,
  restoreShopBackupData
} from '../src/lib/backup.js';

describe('backup.js - Studio Settings Backup & Restore Engine', () => {
  it('generates valid versioned backup schema object', () => {
    const backup = exportShopBackupData();
    assert.equal(backup.app, 'AutoFit');
    assert.equal(backup.schemaVersion, '1.0.0');
    assert.ok(backup.exportedAt);
    assert.ok(backup.data);
    assert.ok(Array.isArray(backup.data.customSheets));
    assert.ok(Array.isArray(backup.data.customSizes));
    assert.ok(Array.isArray(backup.data.studioTemplates));
  });

  it('validates and extracts data from legitimate backup JSON', () => {
    const validJson = JSON.stringify({
      app: 'AutoFit',
      schemaVersion: '1.0.0',
      exportedAt: '2026-10-11T12:00:00.000Z',
      data: {
        customSheets: [{ id: 'sheet_special', name: 'Special Card', w: 5, h: 7 }],
        customSizes: [{ id: 'custom_sq', name: 'Square 2.5', w: 2.5, h: 2.5 }],
        studioTemplates: []
      }
    });

    const extracted = parseAndValidateBackup(validJson);
    assert.ok(extracted);
    assert.equal(extracted.customSheets.length, 1);
    assert.equal(extracted.customSizes.length, 1);
  });

  it('rejects corrupt, foreign, or invalid backup JSON strings', () => {
    assert.throws(() => parseAndValidateBackup(null), /empty or not a string/);
    assert.throws(() => parseAndValidateBackup('invalid json string'), /could not parse file/);
    assert.throws(() => parseAndValidateBackup(JSON.stringify({ app: 'OtherApp' })), /not an AutoFit backup/);
    assert.throws(() => parseAndValidateBackup(JSON.stringify({ app: 'AutoFit' })), /missing data object/);
  });

  it('handles restore operations gracefully in non-browser test environment', () => {
    const validJson = JSON.stringify({
      app: 'AutoFit',
      data: { customSheets: [], customSizes: [], studioTemplates: [] }
    });
    const result = restoreShopBackupData(validJson);
    assert.equal(result.success, true);
  });
});
