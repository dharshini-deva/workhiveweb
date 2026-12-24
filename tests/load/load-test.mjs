import path from 'node:path';
import { performance } from 'node:perf_hooks';
import { fileURLToPath } from 'node:url';
import {
  addDataTable,
  addSummaryTable,
  createStyledWorkbook,
  ensureReportsDir,
  statusBadge,
  styleTitleBanner,
  writeJsonSnapshot,
} from '../utils/excelHelper.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPORTS_DIR = ensureReportsDir(path.resolve(__dirname, '../reports'));

const WEB_BASE = (process.env.LOAD_WEB_URL || 'http://127.0.0.1:5173').replace(/\/$/, '');
const API_BASE = (process.env.LOAD_API_URL || 'http://127.0.0.1/Workhive_backend-main').replace(/\/$/, '');
const CONCURRENCY = Math.max(1, Number(process.env.LOAD_CONCURRENCY || 10));
const REQUESTS_PER_TARGET = Math.max(1, Number(process.env.LOAD_REQUESTS || 50));
const TIMEOUT_MS = Math.max(1000, Number(process.env.LOAD_TIMEOUT_MS || 10000));

function assertLocalTarget(urlString) {
  if (process.env.ALLOW_NON_LOCAL_LOAD === '1') return;
  const host = new URL(urlString).hostname;
  if (!['localhost', '127.0.0.1', '::1'].includes(host)) {
    throw new Error(`Refusing to load-test non-local host "${host}". Set ALLOW_NON_LOCAL_LOAD=1 only for servers you own.`);
  }
}

function percentile(sorted, p) {
  if (sorted.length === 0) return 0;
  const idx = Math.min(sorted.length - 1, Math.max(0, Math.ceil((p / 100) * sorted.length) - 1));
  return sorted[idx];
}

async function runTarget(target) {
  const latencies = [];
  const statusCodes = {};
  let success = 0;
  let errors = 0;
  let nextIdx = 0;

  const startedAt = performance.now();

  async function worker() {
    while (true) {
      const idx = nextIdx;
      nextIdx += 1;
      if (idx >= REQUESTS_PER_TARGET) break;

      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
      const t0 = performance.now();

      try {
        const res = await fetch(target.url, {
          method: 'GET',
          signal: controller.signal,
        });
        await res.arrayBuffer();
        const elapsed = performance.now() - t0;
        latencies.push(elapsed);
        const code = String(res.status);
        statusCodes[code] = (statusCodes[code] || 0) + 1;
        if (res.status >= 200 && res.status < 400) {
          success += 1;
        } else {
          errors += 1;
        }
      } catch {
        const elapsed = performance.now() - t0;
        latencies.push(elapsed);
        statusCodes.NETWORK_ERR = (statusCodes.NETWORK_ERR || 0) + 1;
        errors += 1;
      } finally {
        clearTimeout(timer);
      }
    }
  }

  const workers = Array.from({ length: Math.min(CONCURRENCY, REQUESTS_PER_TARGET) }, () => worker());
  await Promise.all(workers);

  const durationSec = Math.max((performance.now() - startedAt) / 1000, 0.001);
  latencies.sort((a, b) => a - b);
  const avg = latencies.length ? latencies.reduce((a, b) => a + b, 0) / latencies.length : 0;
  const errorRate = (errors / REQUESTS_PER_TARGET) * 100;
  const rps = REQUESTS_PER_TARGET / durationSec;
  const status = errorRate === 0 && percentile(latencies, 95) < 1500 ? 'PASS' : errorRate < 5 ? 'WARN' : 'FAIL';

  return {
    name: target.name,
    url: target.url,
    totalRequests: REQUESTS_PER_TARGET,
    concurrency: Math.min(CONCURRENCY, REQUESTS_PER_TARGET),
    success,
    errors,
    errorRate: Number(errorRate.toFixed(2)),
    durationSec: Number(durationSec.toFixed(2)),
    rps: Number(rps.toFixed(2)),
    minMs: Number((latencies[0] || 0).toFixed(2)),
    avgMs: Number(avg.toFixed(2)),
    p50Ms: Number(percentile(latencies, 50).toFixed(2)),
    p95Ms: Number(percentile(latencies, 95).toFixed(2)),
    p99Ms: Number(percentile(latencies, 99).toFixed(2)),
    maxMs: Number((latencies[latencies.length - 1] || 0).toFixed(2)),
    statusCodes: Object.entries(statusCodes)
      .map(([code, count]) => `${code}: ${count}`)
      .join(', '),
    status,
  };
}

async function main() {
  assertLocalTarget(WEB_BASE);
  assertLocalTarget(API_BASE);

  const targets = [
    { name: 'Web App Landing (/)', url: `${WEB_BASE}/` },
    { name: 'Web App Login (/login)', url: `${WEB_BASE}/login` },
    { name: 'PHP API - admin_fetch_users', url: `${API_BASE}/admin_fetch_users.php` },
    { name: 'PHP API - get_projects', url: `${API_BASE}/get_projects.php` },
    { name: 'PHP API - get_pending_leaves', url: `${API_BASE}/get_pending_leaves.php` },
    { name: 'PHP API - get_teams', url: `${API_BASE}/get_teams.php` },
  ];

  const startedAt = new Date().toISOString();
  const results = [];

  for (const target of targets) {
    console.log(`Load testing ${target.name} (${REQUESTS_PER_TARGET} req @ ${CONCURRENCY} concurrency)...`);
    const metrics = await runTarget(target);
    results.push(metrics);
    console.log(
      `  -> [${metrics.status}] ${metrics.rps} RPS | avg=${metrics.avgMs}ms | p95=${metrics.p95Ms}ms | err=${metrics.errorRate}%`
    );
  }

  const finishedAt = new Date().toISOString();
  const totalRequests = results.reduce((s, r) => s + r.totalRequests, 0);
  const totalErrors = results.reduce((s, r) => s + r.errors, 0);
  const overallAvg = results.length ? results.reduce((s, r) => s + r.avgMs, 0) / results.length : 0;

  const snapshot = {
    meta: {
      webBase: WEB_BASE,
      apiBase: API_BASE,
      concurrency: CONCURRENCY,
      requestsPerTarget: REQUESTS_PER_TARGET,
      totalRequests,
      totalErrors,
      overallErrorRate: Number(((totalErrors / Math.max(totalRequests, 1)) * 100).toFixed(2)),
      overallAvgLatencyMs: Number(overallAvg.toFixed(2)),
      startedAt,
      finishedAt,
    },
    results,
  };

  writeJsonSnapshot(path.join(REPORTS_DIR, 'load-results.json'), snapshot);

  const wb = createStyledWorkbook('WorkHive Load Test');
  const summary = wb.addWorksheet('Summary');
  styleTitleBanner(
    summary,
    'WorkHive — Node.js Load Test Report',
    `Web: ${WEB_BASE} | API: ${API_BASE} | Concurrency: ${CONCURRENCY} | Generated: ${finishedAt}`,
    2
  );
  addSummaryTable(summary, 4, [
    ['Web Base URL', WEB_BASE],
    ['API Base URL', API_BASE],
    ['Concurrency Level', CONCURRENCY],
    ['Requests per Endpoint', REQUESTS_PER_TARGET],
    ['Endpoints Tested', results.length],
    ['Total Requests Sent', totalRequests],
    ['Total Errors', totalErrors],
    ['Overall Error Rate (%)', `${snapshot.meta.overallErrorRate}%`],
    ['Avg Endpoint Latency (ms)', snapshot.meta.overallAvgLatencyMs],
    ['Started At', startedAt],
    ['Finished At', finishedAt],
  ]);

  const metricsSheet = wb.addWorksheet('Endpoint Metrics');
  styleTitleBanner(
    metricsSheet,
    'Per-Endpoint Performance Metrics',
    'Read-only GET concurrency benchmark (local environment)',
    15
  );
  addDataTable(
    metricsSheet,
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
    results,
    statusBadge
  );

  const reportPath = path.join(REPORTS_DIR, 'load-test-report.xlsx');
  await wb.xlsx.writeFile(reportPath);
  console.log(`\nLoad test Excel report written to: ${reportPath}`);
}

main().catch((err) => {
  console.error('Fatal load test error:', err);
  process.exit(1);
});
