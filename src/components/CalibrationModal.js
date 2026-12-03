/**
 * CalibrationModal.js — Interactive Printer Alignment & Scale Diagnostic Modal
 */
import { generateCalibrationSVG, printCalibrationSheet } from '../lib/calibration.js';

export function CalibrationModalHTML() {
  return `
    <div class="modal-backdrop" id="calibration-modal" aria-hidden="true" style="display:none">
      <div class="modal-card fade-in" role="dialog" aria-labelledby="calib-modal-title" style="max-width:760px; max-height:90vh; display:flex; flex-direction:column;">
        <div class="modal-header">
          <div style="display:flex; align-items:center; gap:8px;">
            <span style="font-size:20px;">🎯</span>
            <div>
              <div class="modal-title" id="calib-modal-title" style="margin-bottom:2px;">Printer Alignment & 1:1 Scale Diagnostic</div>
              <div style="font-size:11.5px; color:var(--ink-secondary);">Verify mechanical roller margins, scale accuracy & ink nozzle density before printing</div>
            </div>
          </div>
          <button class="modal-close" id="btn-close-calib" aria-label="Close modal">&times;</button>
        </div>

        <div class="modal-body" style="padding:16px 20px; overflow-y:auto; display:flex; flex-direction:column; gap:14px;">
          <!-- Calibration Pattern Live Preview -->
          <div id="calib-svg-preview-wrap" style="background:#ffffff; border-radius:8px; border:1px solid var(--border-medium); height:340px; overflow:hidden; display:flex; align-items:center; justify-content:center; box-shadow:0 4px 12px rgba(0,0,0,0.2);">
            <!-- SVG inserted dynamically -->
          </div>

          <!-- Feature guide checklist -->
          <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(200px, 1fr)); gap:10px;">
            <div style="background:var(--bg-card); padding:10px 12px; border-radius:6px; border:1px solid var(--border-subtle);">
              <div style="font-size:11.5px; font-weight:700; color:var(--ink-primary); margin-bottom:4px;">📏 1:1 Scale Target</div>
              <div style="font-size:10.5px; color:var(--ink-secondary); line-height:1.4;">Place a physical ruler over the 2.00" square. If not exact, set printer driver scale to 100% (disable 'Fit to Page').</div>
            </div>
            <div style="background:var(--bg-card); padding:10px 12px; border-radius:6px; border:1px solid var(--border-subtle);">
              <div style="font-size:11.5px; font-weight:700; color:var(--ink-primary); margin-bottom:4px;">📐 Margin Bleed Lines</div>
              <div style="font-size:10.5px; color:var(--ink-secondary); line-height:1.4;">Shows 0.12", 0.20", and 0.50" boundaries to detect where your physical printer rollers clip paper edges.</div>
            </div>
            <div style="background:var(--bg-card); padding:10px 12px; border-radius:6px; border:1px solid var(--border-subtle);">
              <div style="font-size:11.5px; font-weight:700; color:var(--ink-primary); margin-bottom:4px;">🌈 CMYK Nozzle Check</div>
              <div style="font-size:10.5px; color:var(--ink-secondary); line-height:1.4;">Cyan, Magenta, Yellow & Black density ramps to spot horizontal banding or clogged printhead nozzles.</div>
            </div>
          </div>

          <!-- Action Footer -->
          <div style="display:flex; justify-content:flex-end; align-items:center; gap:10px; margin-top:6px;">
            <span id="calib-sheet-label" style="font-size:11.5px; color:var(--ink-muted); margin-right:auto; font-family:var(--font-mono);">Sheet: Letter (8.5 × 11 in)</span>
            <button class="btn ghost" id="btn-cancel-calib" style="padding:7px 14px; font-size:12px;">Close</button>
            <button class="btn primary" id="btn-print-calib-now" style="padding:7px 18px; font-size:12px; display:flex; align-items:center; gap:6px;">
              <span>🖨️</span> Print Test Sheet (1:1 Scale)
            </button>
          </div>
        </div>
      </div>
    </div>
  `;
}

export function initCalibrationModal(containerEl, getSheetCallback) {
  const modalEl = containerEl.querySelector('#calibration-modal');
  const btnClose = containerEl.querySelector('#btn-close-calib');
  const btnCancel = containerEl.querySelector('#btn-cancel-calib');
  const btnPrint = containerEl.querySelector('#btn-print-calib-now');
  const previewWrap = containerEl.querySelector('#calib-svg-preview-wrap');
  const sheetLabel = containerEl.querySelector('#calib-sheet-label');

  function open() {
    const sheet = (typeof getSheetCallback === 'function') ? getSheetCallback() : { w: 8.5, h: 11, name: 'Letter' };
    if (previewWrap) {
      previewWrap.innerHTML = generateCalibrationSVG(sheet.w, sheet.h);
    }
    if (sheetLabel) {
      sheetLabel.textContent = `Sheet: ${sheet.name || 'Current'} (${sheet.w} × ${sheet.h} in)`;
    }
    if (modalEl) {
      modalEl.style.display = 'flex';
      modalEl.setAttribute('aria-hidden', 'false');
    }
  }

  function close() {
    if (modalEl) {
      modalEl.style.display = 'none';
      modalEl.setAttribute('aria-hidden', 'true');
    }
  }

  btnClose?.addEventListener('click', close);
  btnCancel?.addEventListener('click', close);
  modalEl?.addEventListener('click', (e) => {
    if (e.target === modalEl) close();
  });

  btnPrint?.addEventListener('click', () => {
    const sheet = (typeof getSheetCallback === 'function') ? getSheetCallback() : { w: 8.5, h: 11 };
    printCalibrationSheet(sheet.w, sheet.h);
  });

  return { open, close, isOpen: () => Boolean(modalEl && modalEl.style.display !== 'none') };
}
