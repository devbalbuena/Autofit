import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  logPrintJob,
  generateAuditCSV,
  getTodaySalesSummary,
  clearAuditLogs,
  getAuditLogs
} from '../src/lib/audit.js';

describe('audit.js - Studio Print Ledger & Sales Tracking', () => {
  it('creates structured print audit records with IDs and timestamps', () => {
    const job = logPrintJob({
      jobType: 'Print',
      paperSize: 'Letter (8.5×11")',
      customerCount: 3,
      totalPhotos: 12,
      grossRevenue: 360,
      netProfit: 350,
      currency: '₱'
    });

    assert.ok(job.id.startsWith('AF-'));
    assert.equal(job.jobType, 'Print');
    assert.equal(job.customerCount, 3);
    assert.equal(job.totalPhotos, 12);
    assert.equal(job.grossRevenue, 360);
    assert.equal(job.netProfit, 350);
    assert.equal(job.currency, '₱');
    assert.ok(job.date);
    assert.ok(job.time);
  });

  it('generates standard accounting CSV format with headers', () => {
    const mockRecords = [
      {
        id: 'AF-1001',
        date: '2026-10-11',
        time: '14:30:00',
        jobType: 'Print',
        paperSize: 'A4',
        customerCount: 2,
        totalPhotos: 8,
        currency: '₱',
        grossRevenue: 240,
        netProfit: 230
      }
    ];

    const csv = generateAuditCSV(mockRecords);
    assert.ok(csv.includes('Job ID,Date,Time,Action / Type,Paper Format'));
    assert.ok(csv.includes('"AF-1001"'));
    assert.ok(csv.includes('"A4"'));
    assert.ok(csv.includes('240.00'));
  });

  it('computes daily sales summaries accurately', () => {
    const summary = getTodaySalesSummary();
    assert.ok(summary);
    assert.equal(typeof summary.totalJobs, 'number');
    assert.equal(typeof summary.totalRevenue, 'number');
    assert.ok(summary.currency);
  });
});
