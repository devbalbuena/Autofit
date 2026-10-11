/**
 * backup.js — Shop Profile, Templates & Custom Dimensions Backup Engine
 * Exports and restores full studio configuration via portable JSON files.
 */

export function exportShopBackupData() {
  const getParsed = (key, fallback) => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  };

  return {
    app: 'AutoFit',
    schemaVersion: '1.0.0',
    exportedAt: new Date().toISOString(),
    data: {
      customSheets: getParsed('autofit_custom_sheets', []),
      customSizes: getParsed('autofit_custom_sizes', []),
      studioTemplates: getParsed('autofit_studio_templates', []),
      pricing: getParsed('autofit_pricing_config', {}),
      shopProfile: getParsed('autofit_shop_profile', {}),
      unitPreference: (typeof localStorage !== 'undefined') ? (localStorage.getItem('autofit_unit_pref') || 'in') : 'in',
      theme: (typeof localStorage !== 'undefined') ? (localStorage.getItem('autofit_theme') || 'dark') : 'dark',
    }
  };
}

export function downloadShopBackupFile(filename = null) {
  const backup = exportShopBackupData();
  const dateStr = new Date().toISOString().slice(0, 10);
  const finalName = filename || `autofit-shop-backup-${dateStr}.json`;

  const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', finalName);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function parseAndValidateBackup(jsonString) {
  if (!jsonString || typeof jsonString !== 'string') {
    throw new Error('Invalid backup file: empty or not a string');
  }

  let parsed;
  try {
    parsed = JSON.parse(jsonString);
  } catch (err) {
    throw new Error('Invalid JSON format: could not parse file');
  }

  if (!parsed || parsed.app !== 'AutoFit') {
    throw new Error('Invalid backup file: not an AutoFit backup');
  }

  if (!parsed.data || typeof parsed.data !== 'object') {
    throw new Error('Invalid backup file: missing data object');
  }

  return parsed.data;
}

export function restoreShopBackupData(jsonString) {
  const data = parseAndValidateBackup(jsonString);
  if (typeof localStorage === 'undefined') return { success: true };

  let restoredCounts = {
    customSheets: 0,
    customSizes: 0,
    studioTemplates: 0
  };

  if (Array.isArray(data.customSheets)) {
    localStorage.setItem('autofit_custom_sheets', JSON.stringify(data.customSheets));
    restoredCounts.customSheets = data.customSheets.length;
  }

  if (Array.isArray(data.customSizes)) {
    localStorage.setItem('autofit_custom_sizes', JSON.stringify(data.customSizes));
    restoredCounts.customSizes = data.customSizes.length;
  }

  if (Array.isArray(data.studioTemplates)) {
    localStorage.setItem('autofit_studio_templates', JSON.stringify(data.studioTemplates));
    restoredCounts.studioTemplates = data.studioTemplates.length;
  }

  if (data.pricing && typeof data.pricing === 'object') {
    localStorage.setItem('autofit_pricing_config', JSON.stringify(data.pricing));
  }

  if (data.shopProfile && typeof data.shopProfile === 'object') {
    localStorage.setItem('autofit_shop_profile', JSON.stringify(data.shopProfile));
  }

  if (data.unitPreference) {
    localStorage.setItem('autofit_unit_pref', data.unitPreference);
  }

  if (data.theme) {
    localStorage.setItem('autofit_theme', data.theme);
  }

  return {
    success: true,
    ...restoredCounts
  };
}
