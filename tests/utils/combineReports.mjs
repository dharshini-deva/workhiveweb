import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  addDataTable,
  addSummaryTable,
  createStyledWorkbook,
  ensureReportsDir,
  severityBadge,
  statusBadge,
  styleTitleBanner,
} from './excelHelper.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPORTS_DIR = ensureReportsDir(path.resolve(__dirname, '../reports'));

function readJsonIfExists(fileName) {
  const full = path.join(REPORTS_DIR, fileName);
  if (!fs.existsSync(full)) return null;
  return JSON.parse(fs.readFileSync(full, 'utf8'));
}

async function main() {
  const e2e = readJsonIfExists('selenium-results.json');
  const sec = readJsonIfExists('security-results.json');
  const load = readJsonIfExists('load-results.json');

  const wb = createStyledWorkbook('WorkHive Combined QA Report');
  const now = new Date().toISOString();

  const exec = wb.addWorksheet('Executive Summary');
  styleTitleBanner(
    exec,
    'WorkHive — Combined QA, Security & Load Report',
    `Generated: ${now} | Contains Selenium E2E, Static PHP Audit, and Node.js Load Test`,
    2
  );

  const summaryRows = [
    ['Generated At', now],
    ['Selenium E2E - Total / Passed / Failed / Skipped', e2e ? `${e2e.meta.total} / ${e2e.meta.passed} / ${e2e.meta.failed} / ${e2e.meta.skipped}` : 'Not run'],
    ['Selenium E2E - Pass Rate', e2e ? e2e.meta.passRate : 'N/A'],
    ['Security Audit - PHP Files Scanned', sec ? sec.meta.scannedFiles : 'Not run'],
    ['Security Audit - Total Findings', sec ? sec.meta.totalFindings : 'N/A'],
    ['Security Audit - Critical / High / Medium / Low', sec ? `${sec.meta.critical} / ${sec.meta.high} / ${sec.meta.medium} / ${sec.meta.low}` : 'N/A'],
    ['Load Test - Total Requests', load ? load.meta.totalRequests : 'Not run'],
    ['Load Test - Overall Error Rate', load ? `${load.meta.overallErrorRate}%` : 'N/A'],
    ['Load Test - Avg Endpoint Latency (ms)', load ? load.meta.overallAvgLatencyMs : 'N/A'],
  ];
  addSummaryTable(exec, 4, summaryRows);

  if (e2e) {
    const s = wb.addWorksheet('Selenium E2E');
    styleTitleBanner(s, 'Selenium E2E Test Results', `Target: ${e2e.meta.baseUrl}`, 7);
    addDataTable(
      s,
      4,
      [
        { header: 'ID', key: 'id', width: 10, align: 'center' },
        { header: 'Suite', key: 'suite', width: 14 },
        { header: 'Test Case', key: 'name', width: 42 },
        { header: 'Status', key: 'status', width: 12, align: 'center' },
        { header: 'Duration (ms)', key: 'durationMs', width: 15, align: 'right', numFmt: '#,##0' },
        { header: 'Details', key: 'details', width: 46 },
        { header: 'Error', key: 'error', width: 46 },
      ],
      e2e.results,
      statusBadge
    );
  }

  if (sec) {
    const s = wb.addWorksheet('Security Audit');
    styleTitleBanner(s, 'Backend PHP Static Security Audit', `Scanned ${sec.meta.scannedFiles} PHP files`, 10);
    addDataTable(
      s,
      4,
      [
        { header: 'Rule ID', key: 'ruleId', width: 13, align: 'center' },
        { header: 'Severity', key: 'severity', width: 12, align: 'center' },
        { header: 'File', key: 'file', width: 28 },
        { header: 'Line', key: 'line', width: 8, align: 'center' },
        { header: 'Category', key: 'category', width: 28 },
        { header: 'CWE', key: 'cwe', width: 11, align: 'center' },
        { header: 'OWASP', key: 'owasp', width: 28 },
        { header: 'Issue', key: 'issue', width: 42 },
        { header: 'Code / Context', key: 'snippet', width: 42 },
        { header: 'Recommended Remediation', key: 'remediation', width: 50 },
      ],
      sec.findings,
      severityBadge
    );

    const fsSheet = wb.addWorksheet('Security File Summary');
    styleTitleBanner(fsSheet, 'Per-File Risk Summary', 'Finding counts grouped by PHP file', 7);
    addDataTable(
      fsSheet,
      4,
      [
        { header: 'PHP File', key: 'file', width: 32 },
        { header: 'Lines', key: 'lines', width: 10, align: 'right', numFmt: '#,##0' },
        { header: 'Critical', key: 'critical', width: 11, align: 'center' },
        { header: 'High', key: 'high', width: 10, align: 'center' },
        { header: 'Medium', key: 'medium', width: 10, align: 'center' },
        { header: 'Low', key: 'low', width: 10, align: 'center' },
        { header: 'Total', key: 'total', width: 10, align: 'center' },
      ],
      sec.fileSummary
    );
  }

  if (load) {
    const s = wb.addWorksheet('Load Test');
    styleTitleBanner(s, 'Node.js Load Test Metrics', `Concurrency: ${load.meta.concurrency} | Requests/endpoint: ${load.meta.requestsPerTarget}`, 15);
    addDataTable(
      s,
      4,
      [
        { header: 'Endpoint', key: 'name', width: 30 },
        { header: 'URL', key: 'url', width: 44 },
        { header: 'Status', key: 'status', width: 10, align: 'center' },
        { header: 'Requests', key: 'totalRequests', width: 11, align: 'right', numFmt: '#,##0' },
        { header: 'Success', key: 'success', width: 10, align: 'right', numFmt: '#,##0' },
        { header: 'Errors', key: 'errors', width: 9, align: 'right', numFmt: '#,##0' },
        { header: 'Error %', key: 'errorRate', width: 10, align: 'right', numFmt: '0.00' },
        { header: 'RPS', key: 'rps', width: 10, align: 'right', numFmt: '0.00' },
        { header: 'Min (ms)', key: 'minMs', width: 11, align: 'right', numFmt: '0.00' },
        { header: 'Avg (ms)', key: 'avgMs', width: 11, align: 'right', numFmt: '0.00' },
        { header: 'P50 (ms)', key: 'p50Ms', width: 11, align: 'right', numFmt: '0.00' },
        { header: 'P95 (ms)', key: 'p95Ms', width: 11, align: 'right', numFmt: '0.00' },
        { header: 'P99 (ms)', key: 'p99Ms', width: 11, align: 'right', numFmt: '0.00' },
        { header: 'Max (ms)', key: 'maxMs', width: 11, align: 'right', numFmt: '0.00' },
        { header: 'Status Codes', key: 'statusCodes', width: 22 },
      ],
      load.results,
      statusBadge
    );
  }

  const outPath = path.join(REPORTS_DIR, 'workhive-combined-qa-report.xlsx');
  await wb.xlsx.writeFile(outPath);
  console.log(`Combined Excel report written to: ${outPath}`);
}

main().catch((err) => {
  console.error('Fatal combine report error:', err);
  process.exit(1);
});
