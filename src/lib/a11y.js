/**
 * a11y.js — Screen Reader Live Announcements & Accessibility Utilities
 * Provides WCAG 2.1 AA compliant live announcements for print shop state changes.
 */

let announcerElement = null;

export function initAnnouncer() {
  if (typeof document === 'undefined') return;
  announcerElement = document.getElementById('a11y-announcer');
  if (!announcerElement) {
    announcerElement = document.createElement('div');
    announcerElement.id = 'a11y-announcer';
    announcerElement.className = 'sr-only';
    announcerElement.setAttribute('aria-live', 'polite');
    announcerElement.setAttribute('aria-atomic', 'true');
    document.body.appendChild(announcerElement);
  }
}

export function announce(message) {
  if (!message || typeof document === 'undefined') return;
  if (!announcerElement) initAnnouncer();
  if (announcerElement) {
    announcerElement.textContent = '';
    setTimeout(() => {
      announcerElement.textContent = message;
    }, 50);
  }
}
