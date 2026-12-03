/**
 * ClaimSlipModal.js — Customer Job Claim Stub & Order Ticket Generator
 * Generates an official, thermal-printable or bond-printable claim slip
 * with customer details, ID packages ordered, total pricing, and claim code.
 */
import { escapeHtml } from '../lib/escapeHtml.js';
import { toast } from '../lib/toast.js';

export function ClaimSlipModalHTML() {
  return `
    <div class="modal-backdrop" id="claim-slip-modal" aria-hidden="true" style="display:none">
      <div class="modal-card fade-in" role="dialog" aria-labelledby="claim-modal-title" style="max-width:440px; display:flex; flex-direction:column;">
        <div class="modal-header">
          <div style="display:flex; align-items:center; gap:8px;">
            <span style="font-size:20px;">🧾</span>
            <div>
              <div class="modal-title" id="claim-modal-title" style="margin-bottom:2px;">Job Claim Stub & Order Slip</div>
              <div style="font-size:11.5px; color:var(--text-muted);">Customer receipt & claim ticket for photo print orders</div>
            </div>
          </div>
          <button class="modal-close" id="btn-close-claim-slip" aria-label="Close modal">&times;</button>
        </div>

        <div class="modal-body" style="padding:14px 18px; display:flex; flex-direction:column; gap:12px;">
          <!-- Shop Branding & Pickup Note Accordion -->
          <div style="background:var(--bg-card); border:1px solid var(--border-subtle); border-radius:6px; padding:8px 12px;">
            <div style="display:flex; justify-content:space-between; align-items:center; cursor:pointer;" id="toggle-shop-settings">
              <span style="font-size:11px; font-weight:700; color:var(--ink-primary); display:flex; align-items:center; gap:5px;">
                <span>🏪</span> Shop Branding & Pickup Notes
              </span>
              <span id="shop-settings-arrow" style="font-size:10px; color:var(--ink-muted);">▼</span>
            </div>
            <div id="shop-settings-fields" style="display:none; margin-top:8px; flex-direction:column; gap:6px;">
              <input type="text" id="input-shop-name" placeholder="Shop Name (e.g. Apex Photo & Print)" class="input-text" style="font-size:11px; padding:4px 8px;" />
              <input type="text" id="input-shop-contact" placeholder="Branch / Tel (e.g. Branch #2 • Tel: 555-0199)" class="input-text" style="font-size:11px; padding:4px 8px;" />
              <input type="text" id="input-shop-note" placeholder="Pickup Note (e.g. Rush - Ready at 4 PM)" class="input-text" style="font-size:11px; padding:4px 8px;" />
            </div>
          </div>

          <!-- Claim Slip Preview Card (Thermal Receipt Style) -->
          <div id="claim-slip-ticket" style="background:#ffffff; color:#0f172a; padding:16px; border-radius:8px; font-family:'IBM Plex Mono', monospace, sans-serif; font-size:11.5px; border:1px dashed #cbd5e1; box-shadow:0 4px 12px rgba(0,0,0,0.15);">
            <div style="text-align:center; border-bottom:1px dashed #94a3b8; padding-bottom:8px; margin-bottom:10px;">
              <div id="slip-shop-name" style="font-weight:800; font-size:14px; letter-spacing:0.5px;">AUTOFIT PRINT STUDIO</div>
              <div id="slip-shop-contact" style="font-size:10px; color:#64748b;">PHOTO PRINT & ID EXPRESS SERVICES</div>
              <div id="slip-timestamp" style="font-size:9.5px; color:#64748b; margin-top:3px;">--</div>
            </div>

            <div style="display:flex; justify-content:space-between; margin-bottom:6px; font-size:11px;">
              <span style="color:#64748b;">Order #:</span>
              <span id="slip-order-num" style="font-weight:700;">AF-1001</span>
            </div>

            <div id="slip-items-list" style="border-top:1px dashed #cbd5e1; border-bottom:1px dashed #cbd5e1; padding:8px 0; margin:8px 0; display:flex; flex-direction:column; gap:5px;">
              <!-- Dynamic line items -->
            </div>

            <div style="display:flex; justify-content:space-between; align-items:center; font-weight:800; font-size:13px; margin-top:6px;">
              <span>TOTAL DUE:</span>
              <span id="slip-total-amount" style="color:#0f172a;">₱0.00</span>
            </div>

            <div style="text-align:center; margin-top:14px; border-top:1px dashed #94a3b8; padding-top:10px;">
              <div style="font-family:monospace; font-size:18px; letter-spacing:4px; font-weight:900;">||| | ||||| | ||| |||</div>
              <div id="slip-pickup-note" style="font-size:9px; color:#64748b; margin-top:4px;">Please present this ticket upon claiming photos</div>
              <div style="font-size:9px; color:#64748b;">Thank you for your business!</div>
            </div>
          </div>

          <!-- Actions -->
          <div style="display:flex; gap:8px; margin-top:4px;">
            <button class="btn secondary" id="btn-print-slip" style="flex:1; padding:8px; font-size:12px; display:flex; align-items:center; justify-content:center; gap:6px;">
              <span>🖨️</span> Print Claim Slip
            </button>
            <button class="btn ghost" id="btn-copy-slip" style="padding:8px 12px; font-size:12px;">
              📋 Copy Details
            </button>
          </div>
        </div>
      </div>
    </div>
  `;
}

export function initClaimSlipModal(containerEl, getOrderData) {
  const modalEl   = containerEl.querySelector('#claim-slip-modal') || document.getElementById('claim-slip-modal');
  const closeBtn  = modalEl?.querySelector('#btn-close-claim-slip');
  const printBtn  = modalEl?.querySelector('#btn-print-slip');
  const copyBtn   = modalEl?.querySelector('#btn-copy-slip');

  const slipTime  = modalEl?.querySelector('#slip-timestamp');
  const slipOrder = modalEl?.querySelector('#slip-order-num');
  const slipItems = modalEl?.querySelector('#slip-items-list');
  const slipTotal = modalEl?.querySelector('#slip-total-amount');

  const inputShopName    = modalEl?.querySelector('#input-shop-name');
  const inputShopContact = modalEl?.querySelector('#input-shop-contact');
  const inputShopNote    = modalEl?.querySelector('#input-shop-note');
  const slipShopName     = modalEl?.querySelector('#slip-shop-name');
  const slipShopContact  = modalEl?.querySelector('#slip-shop-contact');
  const slipPickupNote   = modalEl?.querySelector('#slip-pickup-note');

  const toggleSettings   = modalEl?.querySelector('#toggle-shop-settings');
  const settingsFields   = modalEl?.querySelector('#shop-settings-fields');
  const settingsArrow    = modalEl?.querySelector('#shop-settings-arrow');

  const STORAGE_KEY = 'autofit_shop_profile';

  function loadShopProfile() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    return {
      shopName: 'AUTOFIT PRINT STUDIO',
      contact: 'PHOTO PRINT & ID EXPRESS SERVICES',
      pickupNote: 'Please present this ticket upon claiming photos',
    };
  }

  function saveShopProfile(profile) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
    } catch (e) {}
  }

  function applyShopProfile() {
    const p = loadShopProfile();
    if (inputShopName) inputShopName.value = p.shopName;
    if (inputShopContact) inputShopContact.value = p.contact;
    if (inputShopNote) inputShopNote.value = p.pickupNote;

    if (slipShopName) slipShopName.textContent = p.shopName || 'AUTOFIT PRINT STUDIO';
    if (slipShopContact) slipShopContact.textContent = p.contact || '';
    if (slipPickupNote) slipPickupNote.textContent = p.pickupNote || 'Please present this ticket upon claiming photos';
  }

  toggleSettings?.addEventListener('click', () => {
    if (!settingsFields) return;
    const isClosed = settingsFields.style.display === 'none';
    settingsFields.style.display = isClosed ? 'flex' : 'none';
    if (settingsArrow) settingsArrow.textContent = isClosed ? '▲' : '▼';
  });

  function handleProfileInput() {
    const p = {
      shopName: inputShopName?.value.trim() || 'AUTOFIT PRINT STUDIO',
      contact: inputShopContact?.value.trim() || '',
      pickupNote: inputShopNote?.value.trim() || 'Please present this ticket upon claiming photos',
    };
    if (slipShopName) slipShopName.textContent = p.shopName;
    if (slipShopContact) slipShopContact.textContent = p.contact;
    if (slipPickupNote) slipPickupNote.textContent = p.pickupNote;
    saveShopProfile(p);
  }

  inputShopName?.addEventListener('input', handleProfileInput);
  inputShopContact?.addEventListener('input', handleProfileInput);
  inputShopNote?.addEventListener('input', handleProfileInput);

  applyShopProfile();

  if (!modalEl) return { open: () => {}, close: () => {}, isOpen: () => false };

  function open() {
    applyShopProfile();
    const data = getOrderData();
    populateTicket(data);
    modalEl.style.display = 'flex';
    modalEl.setAttribute('aria-hidden', 'false');
  }

  function close() {
    modalEl.style.display = 'none';
    modalEl.setAttribute('aria-hidden', 'true');
  }

  function populateTicket(data) {
    const now = new Date();
    const dateStr = now.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
    const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    if (slipTime) slipTime.textContent = `${dateStr} • ${timeStr}`;

    const orderId = `AF-${Math.floor(1000 + Math.random() * 9000)}`;
    if (slipOrder) slipOrder.textContent = orderId;

    const currency = data.currency || '₱';
    const parsedPrice = parseFloat(data.pricePerId);
    const pricePerId = Number.isFinite(parsedPrice) ? parsedPrice : 30;

    if (slipItems) {
      if (!data.photos || data.photos.length === 0) {
        slipItems.innerHTML = `<div style="color:#64748b;font-style:italic">No photos loaded</div>`;
      } else {
        slipItems.innerHTML = data.photos.map((p, idx) => {
          const qty = p.quantity || 1;
          const name = p.name || `Customer #${idx + 1}`;
          const sizeLabel = p.sizeLabel || p.sizeId || 'ID Photo';
          const lineTotal = qty * pricePerId;
          return `
            <div style="display:flex; justify-content:space-between; align-items:center;">
              <div>
                <div style="font-weight:700;">${escapeHtml(name)}</div>
                <div style="font-size:10px; color:#64748b;">${escapeHtml(sizeLabel)} × ${qty} pcs</div>
              </div>
              <div style="font-weight:700;">${escapeHtml(currency)}${lineTotal.toFixed(2)}</div>
            </div>
          `;
        }).join('');
      }
    }

    const totalQty = (data.photos || []).reduce((acc, p) => acc + (p.quantity || 1), 0);
    const totalAmount = totalQty * pricePerId;
    if (slipTotal) slipTotal.textContent = `${currency}${totalAmount.toFixed(2)}`;
  }

  if (closeBtn) closeBtn.addEventListener('click', close);
  modalEl.addEventListener('click', (e) => {
    if (e.target === modalEl) close();
  });

  if (printBtn) {
    printBtn.addEventListener('click', () => {
      const ticketEl = modalEl.querySelector('#claim-slip-ticket');
      if (!ticketEl) return;
      const printWindow = window.open('', '_blank', 'width=350,height=500');
      if (printWindow) {
        printWindow.document.write(`
          <!DOCTYPE html>
          <html>
            <head>
              <title>Customer Claim Slip</title>
              <style>
                body { margin: 0; padding: 10px; font-family: monospace; font-size: 11px; background: #fff; }
                @media print { body { padding: 0; } }
              </style>
            </head>
            <body>
              ${ticketEl.outerHTML}
              <script>
                window.onload = function() { window.print(); window.close(); };
              </script>
            </body>
          </html>
        `);
        printWindow.document.close();
      }
    });
  }

  if (copyBtn) {
    copyBtn.addEventListener('click', () => {
      const order = slipOrder?.textContent || '';
      const total = slipTotal?.textContent || '';
      const summary = `AutoFit Order #${order} | Total: ${total} | Generated: ${new Date().toLocaleDateString()}`;
      if (!navigator.clipboard?.writeText) {
        toast('Clipboard access unavailable in this context', 'error');
        return;
      }
      navigator.clipboard.writeText(summary).then(() => {
        toast('Order details copied to clipboard!', 'success', 2000);
      }).catch(() => {
        toast('Could not copy to clipboard — permission denied', 'error');
      });
    });
  }

  return { open, close, isOpen: () => modalEl.style.display !== 'none' };
}
