/**
 * HistoryPanel component
 * Displays list of recently used photos with thumbnail previews, metadata, and removal controls.
 */
import { loadHistory, removeFromHistory, clearHistory } from '../lib/history.js';
import { getAuditLogs, getTodaySalesSummary, downloadAuditCSV, removeAuditLog, clearAuditLogs } from '../lib/audit.js';
import { escapeHtml } from '../lib/escapeHtml.js';
import { toast } from '../lib/toast.js';

export function HistoryPanelHTML() {
  return `
    <div class="history-panel-container">
      <!-- ── SECTION A: Print Sales & Daily Audit Ledger ── -->
      <div class="history-header" style="margin-bottom:8px;">
        <div class="panel-label" style="margin-bottom:0">📊 Daily Print Sales Ledger</div>
        <button class="btn-text-action" id="btn-export-audit-csv" title="Download daily print sales CSV for accounting">
          📥 Export CSV
        </button>
      </div>

      <div id="audit-sales-summary-card" style="background:var(--bg-card); border:1px solid var(--border-medium); border-radius:6px; padding:10px 12px; margin-bottom:14px;">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">
          <span style="font-size:11px; font-weight:600; color:var(--ink-secondary);">Today's Revenue:</span>
          <span id="audit-today-revenue" style="font-size:13px; font-weight:800; color:var(--accent-hover); font-family:var(--font-mono);">₱0.00</span>
        </div>
        <div style="display:flex; justify-content:space-between; align-items:center; font-size:10.5px; color:var(--ink-muted);">
          <span id="audit-today-jobs">0 Jobs Recorded</span>
          <button class="btn-text-action" id="btn-clear-audit-logs" style="color:var(--danger); font-size:10px;" title="Reset audit log">Clear Ledger</button>
        </div>
        <div id="audit-recent-jobs" style="margin-top:8px; padding-top:6px; border-top:1px dashed var(--border-subtle); display:none; flex-direction:column; gap:4px; max-height:140px; overflow-y:auto;"></div>
      </div>

      <!-- ── SECTION B: Recent Photos ── -->
      <div class="history-header">
        <div class="panel-label" style="margin-bottom:0">Recent Photos</div>
        <button class="btn-history-clear" id="btn-history-clear" title="Clear all history">Clear All</button>
      </div>
      <div class="history-list" id="history-list"></div>
    </div>
  `;
}

/**
 * Initialize and render the history panel
 * @param {HTMLElement} containerEl
 * @param {Function} onSelectPhoto - Callback when a history item is clicked
 */
export function initHistoryPanel(containerEl, onSelectPhoto) {
  const listEl = containerEl.querySelector('#history-list');
  const clearBtn = containerEl.querySelector('#btn-history-clear');
  const exportCsvBtn   = containerEl.querySelector('#btn-export-audit-csv');
  const clearAuditBtn  = containerEl.querySelector('#btn-clear-audit-logs');
  const todayRevenueEl = containerEl.querySelector('#audit-today-revenue');
  const todayJobsEl    = containerEl.querySelector('#audit-today-jobs');
  const recentJobsEl   = containerEl.querySelector('#audit-recent-jobs');

  function renderAuditSummary() {
    const summary = getTodaySalesSummary();
    if (todayRevenueEl) {
      todayRevenueEl.textContent = `${summary.currency}${summary.totalRevenue.toFixed(2)}`;
    }
    if (todayJobsEl) {
      todayJobsEl.textContent = `${summary.totalJobs} Jobs (${summary.totalPhotos} Photos)`;
    }
    if (recentJobsEl) {
      const recent = getAuditLogs().slice(0, 10);
      if (recent.length === 0) {
        recentJobsEl.style.display = 'none';
        recentJobsEl.innerHTML = '';
      } else {
        recentJobsEl.style.display = 'flex';
        recentJobsEl.innerHTML = recent.map(job => `
          <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; font-size:10.5px; color:var(--ink-secondary); padding:2px 0;">
            <span style="overflow:hidden; text-overflow:ellipsis; white-space:nowrap;" title="${escapeHtml(job.paperSize)} • ${escapeHtml(job.date)} ${escapeHtml(job.time)}">
              <b>${escapeHtml(job.jobType)}</b> · ${job.totalPhotos || 0}p · ${escapeHtml((job.time || '').slice(0, 5))}
            </span>
            <span style="display:flex; align-items:center; gap:4px; flex-shrink:0; font-family:var(--font-mono);">
              <span>${escapeHtml(job.currency || '₱')}${(job.grossRevenue || 0).toFixed(2)}</span>
              <button class="btn-audit-delete" data-audit-delete-id="${escapeHtml(job.id)}" title="Remove job" aria-label="Remove print job" style="background:none;border:none;color:var(--ink-muted);cursor:pointer;padding:0 2px;font-size:12px;line-height:1;">&times;</button>
            </span>
          </div>
        `).join('');

        recentJobsEl.querySelectorAll('.btn-audit-delete').forEach(btn => {
          btn.addEventListener('click', (e) => {
            e.stopPropagation();
            removeAuditLog(btn.dataset.auditDeleteId);
            renderAuditSummary();
            toast('Print job removed from ledger', 'info', 2000);
          });
        });
      }
    }
  }

  if (exportCsvBtn) {
    exportCsvBtn.addEventListener('click', () => {
      downloadAuditCSV();
      toast('Exported daily sales CSV', 'success', 2000);
    });
  }

  if (clearAuditBtn) {
    clearAuditBtn.addEventListener('click', () => {
      if (confirm('Reset and clear the print audit sales ledger?')) {
        clearAuditLogs();
        renderAuditSummary();
        toast('Audit ledger cleared', 'info', 2000);
      }
    });
  }

  function render() {
    renderAuditSummary();
    const items = loadHistory();

    if (clearBtn) {
      clearBtn.style.display = items.length > 0 ? 'inline-block' : 'none';
    }

    if (items.length === 0) {
      listEl.innerHTML = `
        <div class="history-empty">
          <div class="history-empty-icon">🕒</div>
          <div>No recent photos</div>
          <div style="font-size:10.5px;color:var(--ink-dim)">Paste or drop a photo to get started</div>
        </div>
      `;
      return;
    }

    listEl.innerHTML = items.map(item => `
      <div class="history-item fade-in" data-id="${escapeHtml(item.id)}" title="Click to reload ${escapeHtml(item.name)}">
        <img class="history-thumb" src="${item.thumbUrl || item.dataUrl}" alt="${escapeHtml(item.name)}" />
        <div class="history-info">
          <div class="history-name">${escapeHtml(item.name)}</div>
          <div class="history-meta">
            ${item.dimensions ? `<span>${item.dimensions.width}×${item.dimensions.height}</span>` : ''}
            <span class="history-date">${escapeHtml(item.savedAt || '')}</span>
          </div>
        </div>
        <button class="btn-history-delete" data-delete-id="${escapeHtml(item.id)}" title="Remove from history" aria-label="Delete">
          &times;
        </button>
      </div>
    `).join('');

    // Wire click on item to load
    listEl.querySelectorAll('.history-item').forEach(el => {
      el.addEventListener('click', (e) => {
        if (e.target.closest('.btn-history-delete')) return;
        const item = items.find(i => i.id === el.dataset.id);
        if (item) onSelectPhoto(item);
      });
    });

    // Wire individual delete buttons
    listEl.querySelectorAll('.btn-history-delete').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = btn.dataset.deleteId;
        removeFromHistory(id);
        render();
        toast('Photo removed from history', 'info', 2000);
      });
    });
  }

  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      if (confirm('Clear all recent photo history?')) {
        clearHistory();
        render();
        toast('History cleared', 'info', 2000);
      }
    });
  }

  render();

  return {
    refresh: render,
  };
}
