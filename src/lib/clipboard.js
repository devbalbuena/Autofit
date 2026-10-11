/**
 * clipboard.js — image extraction and metadata helpers
 */

/**
 * Extract an image File from a ClipboardEvent (Ctrl+V)
 */
export function extractImageFromClipboard(e) {
  const items = Array.from(e.clipboardData?.items ?? []);
  const imgItem = items.find(item => item.type.startsWith('image/'));
  return imgItem ? imgItem.getAsFile() : null;
}

/**
 * Read a File/Blob as a base64 data URL
 */
export function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload  = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
}

/**
 * Return a safe display name from a File object
 */
export function safeFileName(file) {
  if (file.name && file.name !== 'image.png' && file.name !== 'blob') {
    return file.name;
  }
  const ext = file.type?.split('/')[1] ?? 'png';
  return `clipboard-${new Date().toISOString().slice(11, 19).replace(/:/g, '')}.${ext}`;
}

/**
 * Extract natural pixel dimensions and resolution of an image data URL
 * @param {string} dataUrl
 * @returns {Promise<{ width: number, height: number, megapixels: string, orientation: string }>}
 */
export function getImageDimensions(dataUrl) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const mp = ((img.naturalWidth * img.naturalHeight) / 1000000).toFixed(1);
      resolve({
        width: img.naturalWidth,
        height: img.naturalHeight,
        megapixels: `${mp} MP`,
        orientation: img.naturalWidth >= img.naturalHeight ? 'landscape' : 'portrait',
      });
    };
    img.onerror = () => resolve({ width: 0, height: 0, megapixels: 'Unknown', orientation: 'portrait' });
    img.src = dataUrl;
  });
}

/**
 * Format bytes to readable size
 */
/**
 * Downscale ultra high-resolution image for memory-efficient canvas preview
 * (throttles RAM/GPU buffers for 48MP+ DSLR photos while preserving 300 DPI source for print)
 */
export function optimizePreviewImage(dataUrl, maxDimension = 1800) {
  if (typeof document === 'undefined' || typeof Image === 'undefined') {
    return Promise.resolve(dataUrl);
  }
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const { naturalWidth: w, naturalHeight: h } = img;
      if (w <= maxDimension && h <= maxDimension) {
        resolve(dataUrl);
        return;
      }
      const scale = Math.min(maxDimension / w, maxDimension / h);
      const targetW = Math.round(w * scale);
      const targetH = Math.round(h * scale);

      const canvas = document.createElement('canvas');
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(dataUrl);
        return;
      }
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, 0, 0, targetW, targetH);
      resolve(canvas.toDataURL('image/jpeg', 0.92));
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}

