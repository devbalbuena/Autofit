/**
 * Shared ID photo background preset color mapping used by preview, print, and 300 DPI export.
 */
const BG_PRESET_COLORS = {
  white: '#ffffff',
  blue: '#1d4ed8',
  red: '#dc2626',
  gray: '#e2e8f0',
};

export function getBgColorHex(preset) {
  return BG_PRESET_COLORS[preset] || '#ffffff';
}

export function getBgStyle(preset) {
  return `background-color: ${getBgColorHex(preset)};`;
}
