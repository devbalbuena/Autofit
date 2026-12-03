/**
 * calibration.js — Printer Alignment, Scale & Nozzle Calibration Engine
 * Generates millimeter-accurate test sheets with 1:1 physical rulers, margin bleed lines,
 * scale verification squares, and CMYK/RGB nozzle test patterns.
 */
import { toast } from './toast.js';

export function generateCalibrationSVG(sheetWidthInches, sheetHeightInches) {
  const w = parseFloat(sheetWidthInches) || 8.5;
  const h = parseFloat(sheetHeightInches) || 11.0;
  
  // 96 DPI coordinate system for SVG viewbox
  const pxW = w * 96;
  const pxH = h * 96;

  return `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${pxW} ${pxH}" width="100%" height="100%" style="background:#ffffff;display:block;">
      <defs>
        <pattern id="calib-grid-10" width="9.6" height="9.6" patternUnits="userSpaceOnUse">
          <path d="M 9.6 0 L 0 0 0 9.6" fill="none" stroke="#e2e8f0" stroke-width="0.5"/>
        </pattern>
        <pattern id="calib-grid-inch" width="96" height="96" patternUnits="userSpaceOnUse">
          <rect width="96" height="96" fill="url(#calib-grid-10)"/>
          <path d="M 96 0 L 0 0 0 96" fill="none" stroke="#cbd5e1" stroke-width="1"/>
        </pattern>
      </defs>

      <!-- Background 1-Inch Coordinate Grid -->
      <rect width="${pxW}" height="${pxH}" fill="url(#calib-grid-inch)" />

      <!-- Physical Paper Edge Boundary -->
      <rect x="0.5" y="0.5" width="${pxW - 1}" height="${pxH - 1}" fill="none" stroke="#0f172a" stroke-width="1"/>

      <!-- Margin Safety Lines -->
      <!-- 0.12" (11.5px) -->
      <rect x="11.5" y="11.5" width="${pxW - 23}" height="${pxH - 23}" fill="none" stroke="#ef4444" stroke-width="0.8" stroke-dasharray="4,4"/>
      <text x="14" y="24" font-family="monospace" font-size="9" fill="#ef4444">0.12" Margin (Epson L805 / Borderless Min)</text>

      <!-- 0.20" (19.2px) -->
      <rect x="19.2" y="19.2" width="${pxW - 38.4}" height="${pxH - 38.4}" fill="none" stroke="#3b82f6" stroke-width="0.8" stroke-dasharray="3,3"/>
      <text x="22" y="36" font-family="monospace" font-size="9" fill="#3b82f6">0.20" Standard Margin (Canon / HP Safe)</text>

      <!-- 0.50" (48px) -->
      <rect x="48" y="48" width="${pxW - 96}" height="${pxH - 96}" fill="none" stroke="#10b981" stroke-width="1.2"/>
      <text x="52" y="64" font-family="monospace" font-size="10" font-weight="bold" fill="#10b981">0.50" (12.7mm) Safe Zone Boundary</text>

      <!-- Center Alignment Crosshair Target -->
      <g transform="translate(${pxW / 2}, ${pxH / 2})">
        <circle r="96" fill="none" stroke="#0f172a" stroke-width="1"/>
        <circle r="48" fill="none" stroke="#0f172a" stroke-width="0.8" stroke-dasharray="3,3"/>
        <circle r="24" fill="none" stroke="#0f172a" stroke-width="0.6"/>
        <circle r="4" fill="#0f172a"/>
        <line x1="-140" y1="0" x2="140" y2="0" stroke="#0f172a" stroke-width="1.2"/>
        <line x1="0" y1="-140" x2="0" y2="140" stroke="#0f172a" stroke-width="1.2"/>
        <text x="8" y="-8" font-family="sans-serif" font-size="11" font-weight="bold" fill="#0f172a">CENTER (50% / 50%)</text>
      </g>

      <!-- 2.0" x 2.0" Physical Ruler Verification Target (Upper Center-Left) -->
      <g transform="translate(60, 90)">
        <rect width="192" height="192" fill="#f8fafc" stroke="#0f172a" stroke-width="2"/>
        <line x1="0" y1="96" x2="192" y2="96" stroke="#94a3b8" stroke-dasharray="2,2"/>
        <line x1="96" y1="0" x2="96" y2="192" stroke="#94a3b8" stroke-dasharray="2,2"/>
        <rect x="0" y="0" width="96" height="96" fill="#e2e8f0" stroke="#0f172a" stroke-width="1"/>
        <text x="6" y="20" font-family="sans-serif" font-size="10" font-weight="bold" fill="#0f172a">1.00" × 1.00"</text>
        <text x="6" y="34" font-family="sans-serif" font-size="9" fill="#475569">(25.4 × 25.4 mm)</text>
        
        <text x="10" y="140" font-family="sans-serif" font-size="12" font-weight="800" fill="#0f172a">2.00" × 2.00" SCALE TARGET</text>
        <text x="10" y="156" font-family="sans-serif" font-size="9.5" fill="#334155">Measure with physical ruler: must be exact 2.00" (50.8 mm).</text>
        <text x="10" y="170" font-family="sans-serif" font-size="9" fill="#e11d48">If size is distorted, set printer scaling to 100% (disable "Fit to Printable Area").</text>
      </g>

      <!-- CMYK & RGB Color Density & Nozzle Check Bars (Upper Center-Right) -->
      <g transform="translate(${Math.max(280, pxW - 320)}, 90)">
        <text x="0" y="0" font-family="sans-serif" font-size="11" font-weight="bold" fill="#0f172a">NOZZLE & DENSITY CHECK (CMYK + RGB)</text>
        
        <!-- Cyan -->
        <g transform="translate(0, 10)">
          <rect x="0" y="0" width="60" height="18" fill="#00ffff" stroke="#94a3b8"/>
          <rect x="60" y="0" width="60" height="18" fill="rgba(0,255,255,0.7)"/>
          <rect x="120" y="0" width="60" height="18" fill="rgba(0,255,255,0.4)"/>
          <rect x="180" y="0" width="60" height="18" fill="rgba(0,255,255,0.15)"/>
          <text x="248" y="13" font-family="sans-serif" font-size="10" font-weight="bold" fill="#0891b2">CYAN</text>
        </g>

        <!-- Magenta -->
        <g transform="translate(0, 32)">
          <rect x="0" y="0" width="60" height="18" fill="#ff00ff" stroke="#94a3b8"/>
          <rect x="60" y="0" width="60" height="18" fill="rgba(255,0,255,0.7)"/>
          <rect x="120" y="0" width="60" height="18" fill="rgba(255,0,255,0.4)"/>
          <rect x="180" y="0" width="60" height="18" fill="rgba(255,0,255,0.15)"/>
          <text x="248" y="13" font-family="sans-serif" font-size="10" font-weight="bold" fill="#c026d3">MAGENTA</text>
        </g>

        <!-- Yellow -->
        <g transform="translate(0, 54)">
          <rect x="0" y="0" width="60" height="18" fill="#ffff00" stroke="#94a3b8"/>
          <rect x="60" y="0" width="60" height="18" fill="rgba(255,255,0,0.7)"/>
          <rect x="120" y="0" width="60" height="18" fill="rgba(255,255,0,0.4)"/>
          <rect x="180" y="0" width="60" height="18" fill="rgba(255,255,0,0.15)"/>
          <text x="248" y="13" font-family="sans-serif" font-size="10" font-weight="bold" fill="#ca8a04">YELLOW</text>
        </g>

        <!-- Black / Key -->
        <g transform="translate(0, 76)">
          <rect x="0" y="0" width="60" height="18" fill="#000000" stroke="#94a3b8"/>
          <rect x="60" y="0" width="60" height="18" fill="rgba(0,0,0,0.7)"/>
          <rect x="120" y="0" width="60" height="18" fill="rgba(0,0,0,0.4)"/>
          <rect x="180" y="0" width="60" height="18" fill="rgba(0,0,0,0.15)"/>
          <text x="248" y="13" font-family="sans-serif" font-size="10" font-weight="bold" fill="#0f172a">BLACK (K)</text>
        </g>

        <!-- RGB Gamut Check -->
        <g transform="translate(0, 100)">
          <rect x="0" y="0" width="80" height="16" fill="#ef4444"/>
          <rect x="80" y="0" width="80" height="16" fill="#10b981"/>
          <rect x="160" y="0" width="80" height="16" fill="#3b82f6"/>
          <text x="248" y="12" font-family="sans-serif" font-size="9.5" fill="#475569">RGB GAMUT</text>
        </g>
      </g>

      <!-- Bottom Sheet Metadata Header Stamp -->
      <g transform="translate(50, ${pxH - 50})">
        <text x="0" y="0" font-family="sans-serif" font-size="12" font-weight="bold" fill="#0f172a">🖨️ AutoFit Printer Alignment & 1:1 Scale Calibration Pattern</text>
        <text x="0" y="16" font-family="monospace" font-size="9.5" fill="#475569">Paper Dimensions: ${w.toFixed(2)}" × ${h.toFixed(2)}" (${(w * 25.4).toFixed(0)} × ${(h * 25.4).toFixed(0)} mm) • AutoFit Studio Engine</text>
        <text x="0" y="30" font-family="sans-serif" font-size="9" fill="#64748b">Check for head alignment skew, roller feeding drift, and color banding across lines before printing client jobs.</text>
      </g>
    </svg>
  `;
}

export function printCalibrationSheet(sheetWidthInches, sheetHeightInches) {
  const w = parseFloat(sheetWidthInches) || 8.5;
  const h = parseFloat(sheetHeightInches) || 11.0;
  const svgMarkup = generateCalibrationSVG(w, h);

  const printWindow = window.open('', '_blank', 'width=900,height=800');
  if (!printWindow) {
    toast('Please allow popups to open the print calibration sheet', 'error');
    return;
  }

  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
      <head>
        <title>AutoFit - Printer Alignment Test Pattern</title>
        <style>
          @page {
            size: ${w}in ${h}in;
            margin: 0;
          }
          *, *::before, *::after {
            box-sizing: border-box;
            margin: 0;
            padding: 0;
          }
          html, body {
            width: ${w}in;
            height: ${h}in;
            margin: 0;
            padding: 0;
            background: #ffffff;
            overflow: hidden;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          svg {
            width: ${w}in;
            height: ${h}in;
            display: block;
          }
        </style>
      </head>
      <body>
        ${svgMarkup}
        <script>
          window.addEventListener('load', () => {
            setTimeout(() => {
              window.print();
            }, 350);
          });
        </script>
      </body>
    </html>
  `);
  printWindow.document.close();
}
