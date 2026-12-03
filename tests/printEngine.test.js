import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { buildPrintHTML } from '../src/lib/printEngine.js';
import { escapeHtml } from '../src/lib/escapeHtml.js';
import { getBgColorHex, getBgStyle } from '../src/lib/photoColors.js';

describe('escapeHtml.js & photoColors.js', () => {
  it('escapes HTML special characters safely', () => {
    assert.equal(escapeHtml('<script>alert("x")</script> & \'test\''), '&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt; &amp; &#39;test&#39;');
    assert.equal(escapeHtml(null), '');
    assert.equal(escapeHtml(undefined), '');
  });

  it('returns expected hex and CSS styles for background presets', () => {
    assert.equal(getBgColorHex('blue'), '#1d4ed8');
    assert.equal(getBgColorHex('unknown'), '#ffffff');
    assert.equal(getBgStyle('red'), 'background-color: #dc2626;');
  });
});

describe('printEngine.js - buildPrintHTML', () => {
  it('renders physical inch dimensions, escaped watermark, and name tags', () => {
    const html = buildPrintHTML({
      sheetObj: { w: 8.5, h: 11, name: 'Letter <Test>' },
      tiling: {
        cells: [
          { x: 0.2, y: 0.2, w: 2, h: 2, filled: true, photoIndex: 0 },
          { x: 2.3, y: 0.2, w: 2, h: 2, filled: false, photoIndex: 0 },
        ],
      },
      photos: [
        {
          dataUrl: 'data:image/png;base64,AAA',
          adjustments: {
            bgPreset: 'blue',
            nameTag: { enabled: true, text: 'Juan <Dela Cruz>', sub: 'ID #1 & 2' },
          },
        },
      ],
      watermark: 'PROOF <1>',
      showFooterInfo: true,
    });

    assert.ok(html.includes('width: 8.5in;'));
    assert.ok(html.includes('height: 11in;'));
    assert.ok(html.includes('background-color: #1d4ed8;'));
    assert.ok(html.includes('Juan &lt;Dela Cruz&gt;'));
    assert.ok(html.includes('ID #1 &amp; 2'));
    assert.ok(html.includes('PROOF &lt;1&gt;'));
    assert.ok(html.includes('Letter &lt;Test&gt;'));
    assert.equal((html.match(/class="print-cell"/g) || []).length, 1);
  });
});
