/**
 * OvaCare Node.js Load & Performance Test
 *
 * Benchmarks safe, read-only GET endpoints on the OvaCare web app (and optional
 * PHP API base URL) with conservative default concurrency for QA/CI pipelines.
 * Outputs: tests/reports/load-test-report.xlsx
 */
import path from 'node:path';
import { performance } from 'node:perf_hooks';
import { fileURLToPath } from 'node:url';
import {
  addDataTable,
  addSummaryTable,
  createWorkbook,
  ensureDir,
  saveWorkbook,
  styleTitleBanner,
  writeJsonSummary,
} from '../lib/excel-helper.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPORT_DIR = path.resolve(process.env.REPORT_DIR || path.join(__dirname, '..', 'reports'));
const REPORT_PATH = path.join(REPORT_DIR, 'load-test-report.xlsx');
const SUMMARY_JSON = path.join(REPORT_DIR, 'load-test-summary.json');

const BASE_URL = (process.env.BASE_URL || 'http://localhost:5173').replace(/\/+$/, '');
const API_BASE_URL = (process.env.API_BASE_URL || '').replace(/\/+$/, '');
const CONCURRENCY = Math.max(1, Math.min(25, Number(process.env.CONCURRENCY || 5)));
const DURATION_SEC = Math.max(3, Math.min(60, Number(process.env.DURATION_SEC || 10)));
const TIMEOUT_MS = Math.max(1000, Number(process.env.TIMEOUT_MS || 5000));
const P95_SLA_MS = Math.max(100, Number(process.env.P95_SLA_MS || 1500));
const MAX_ERROR_RATE_PCT = Number(process.env.MAX_ERROR_RATE_PCT || 1);

const TARGETS = [
  { name: 'Landing Page', method: 'GET', url: `${BASE_URL}/` },
  { name: 'Login Page', method: 'GET', url: `${BASE_URL}/login` },
  { name: 'Sign Up Page', method: 'GET', url: `${BASE_URL}/signup` },
  { name: 'Forgot Password Page', method: 'GET', url: `${BASE_URL}/forgot-password` },
];

if (API_BASE_URL) {
  TARGETS.push({ name: 'API: Get Videos (Read-Only)', method: 'GET', url: `${API_BASE_URL}/get_videos.php` });
}

function percentile(sortedValues, p) {
  if (sortedValues.length === 0) return 0;
  const idx = Math.min(sortedValues.length - 1, Math.max(0, Math.ceil((p / 100) * sortedValues.length) - 1));
  return Number(sortedValues[idx].toFixed(2));
}

function mean(values) {
  if (values.length === 0) return 0;
  return Number((values.reduce((a, b) => a + b, 0) / values.length).toFixed(2));
}

async function runSingleRequest(url, timeoutMs) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  const start = performance.now();
  try {
    const res = await fetch(url, {
      method: 'GET',
      headers: { Accept: 'text/html,application/json;q=0.9,*/*;q=0.8' },
      signal: controller.signal,
    });
    // Consume body so sockets are cleanly recycled
    await res.arrayBuffer();
    const latencyMs = performance.now() - start;
    return {
      ok: res.status >= 200 && res.status < 400,
      status: res.status,
      latencyMs,
      error: null,
    };
  } catch (err) {
    const latencyMs = performance.now() - start;
    return {
      ok: false,
      status: err?.name === 'AbortError' ? 'TIMEOUT' : 'NET_ERR',
      latencyMs,
      error: err?.message || String(err),
    };
  } finally {
    clearTimeout(timer);
  }
}

async function benchmarkTarget(target, concurrency, durationSec, timeoutMs) {
  const latencies = [];
  const statusCounts = {};
  const perSecond = new Map();
  let success = 0;
  let errors = 0;

  const testStart = performance.now();
  const endTime = testStart + durationSec * 1000;

  async function worker() {
    while (performance.now() < endTime) {
      const result = await runSingleRequest(target.url, timeoutMs);
      const secBucket = Math.max(1, Math.ceil((performance.now() - testStart) / 1000));
      latencies.push(result.latencyMs);

      const codeKey = String(result.status);
      statusCounts[codeKey] = (statusCounts[codeKey] || 0) + 1;

      if (!perSecond.has(secBucket)) {
        perSecond.set(secBucket, { requests: 0, errors: 0, latencies: [] });
      }
      const bucket = perSecond.get(secBucket);
      bucket.requests += 1;
      bucket.latencies.push(result.latencyMs);

      if (result.ok) {
        success += 1;
      } else {
        errors += 1;
        bucket.errors += 1;
      }
    }
  }

  await Promise.all(Array.from({ length: concurrency }, () => worker()));

  const elapsedSec = Math.max(0.001, (performance.now() - testStart) / 1000);
  const totalRequests = success + errors;
  const sorted = [...latencies].sort((a, b) => a - b);
  const errorRatePct = totalRequests > 0 ? Number(((errors / totalRequests) * 100).toFixed(2)) : 100;
  const rps = Number((totalRequests / elapsedSec).toFixed(2));
  const p95 = percentile(sorted, 95);
  const slaPass = totalRequests > 0 && p95 <= P95_SLA_MS && errorRatePct <= MAX_ERROR_RATE_PCT;

  const statusBreakdown = Object.entries(statusCounts)
    .map(([code, count]) => `${code}: ${count}`)
    .join(', ');

  const timeSeriesRows = [...perSecond.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([sec, b]) => ({
      endpoint: target.name,
      second: sec,
      requests: b.requests,
      errors: b.errors,
      avgLatencyMs: mean(b.latencies),
      p95LatencyMs: percentile([...b.latencies].sort((x, y) => x - y), 95),
    }));

  return {
    metrics: {
      name: target.name,
      method: target.method,
      url: target.url,
      totalRequests,
      success,
      errors,
      errorRatePct,
      rps,
      minMs: sorted.length ? Number(sorted[0].toFixed(2)) : 0,
      avgMs: mean(sorted),
      p50Ms: percentile(sorted, 50),
      p90Ms: percentile(sorted, 90),
      p95Ms: p95,
      p99Ms: percentile(sorted, 99),
      maxMs: sorted.length ? Number(sorted[sorted.length - 1].toFixed(2)) : 0,
      statusBreakdown,
      sla: slaPass ? 'PASS' : 'FAIL',
    },
    latencies,
    timeSeriesRows,
  };
}

async function main() {
  const startAll = Date.now();
  ensureDir(REPORT_DIR);

  console.log(`[Load Test] Base URL: ${BASE_URL}`);
  if (API_BASE_URL) console.log(`[Load Test] API Base URL: ${API_BASE_URL}`);
  console.log(`[Load Test] Concurrency: ${CONCURRENCY} workers | Duration per endpoint: ${DURATION_SEC}s`);

  const endpointResults = [];
  const allLatencies = [];
  const allTimeSeries = [];

  for (const target of TARGETS) {
    process.stdout.write(`[Load Test] Benchmarking ${target.name} (${target.url}) ... `);
    const res = await benchmarkTarget(target, CONCURRENCY, DURATION_SEC, TIMEOUT_MS);
    endpointResults.push(res.metrics);
    allLatencies.push(...res.latencies);
    allTimeSeries.push(...res.timeSeriesRows);
    console.log(
      `${res.metrics.totalRequests} reqs | ${res.metrics.rps} RPS | P95: ${res.metrics.p95Ms}ms | Err: ${res.metrics.errorRatePct}% | ${res.metrics.sla}`
    );
  }

  const totalRequests = endpointResults.reduce((s, r) => s + r.totalRequests, 0);
  const totalSuccess = endpointResults.reduce((s, r) => s + r.success, 0);
  const totalErrors = endpointResults.reduce((s, r) => s + r.errors, 0);
  const overallErrorRatePct = totalRequests > 0 ? Number(((totalErrors / totalRequests) * 100).toFixed(2)) : 100;
  const sortedAll = allLatencies.sort((a, b) => a - b);
  const overallAvgMs = mean(sortedAll);
  const overallP95Ms = percentile(sortedAll, 95);
  const avgRps = mean(endpointResults.map((r) => r.rps));
  const passedEndpoints = endpointResults.filter((r) => r.sla === 'PASS').length;
  const overallSla = passedEndpoints === endpointResults.length ? 'PASS' : 'FAIL';
  const durationMs = Date.now() - startAll;

  const wb = createWorkbook('OvaCare Load Test Report');

  // Sheet 1: Summary
  const summarySheet = wb.addWorksheet('Summary');
  styleTitleBanner(
    summarySheet,
    'OvaCare Node.js Load & Performance Test Report',
    `Target: ${BASE_URL} • Concurrency: ${CONCURRENCY} • Duration: ${DURATION_SEC}s/endpoint • Generated ${new Date().toISOString()}`,
    4
  );
  addSummaryTable(summarySheet, 4, [
    ['Base URL', BASE_URL],
    ['Optional API Base URL', API_BASE_URL || 'Not configured (frontend routes only)'],
    ['Concurrent Virtual Users', CONCURRENCY],
    ['Duration per Endpoint (sec)', DURATION_SEC],
    ['Request Timeout (ms)', TIMEOUT_MS],
    ['SLA Threshold (P95 / Max Err%)', `<= ${P95_SLA_MS} ms / <= ${MAX_ERROR_RATE_PCT}%`],
    ['Endpoints Benchmarked', endpointResults.length],
    ['Endpoints Passing SLA', `${passedEndpoints} / ${endpointResults.length}`],
    ['Total Requests Sent', totalRequests],
    ['Total Successful (2xx/3xx)', totalSuccess],
    ['Total Errors', totalErrors],
    ['Overall Error Rate (%)', overallErrorRatePct, overallErrorRatePct <= MAX_ERROR_RATE_PCT ? 'PASS' : 'FAIL'],
    ['Average Throughput (RPS)', avgRps],
    ['Overall Avg Latency (ms)', overallAvgMs],
    ['Overall P95 Latency (ms)', overallP95Ms, overallP95Ms <= P95_SLA_MS ? 'PASS' : 'FAIL'],
    ['Total Run Duration (ms)', durationMs],
    ['Overall SLA Status', overallSla, overallSla],
  ]);

  // Sheet 2: Endpoint Results
  const resultsSheet = wb.addWorksheet('Endpoint Results');
  addDataTable(
    resultsSheet,
    [
      { header: 'Endpoint', key: 'name', width: 26 },
      { header: 'Method', key: 'method', width: 9, align: 'center' },
      { header: 'URL', key: 'url', width: 38 },
      { header: 'Requests', key: 'totalRequests', width: 11, align: 'center' },
      { header: 'Success', key: 'success', width: 10, align: 'center' },
      { header: 'Errors', key: 'errors', width: 9, align: 'center' },
      { header: 'Error %', key: 'errorRatePct', width: 10, align: 'center', numFmt: '0.00' },
      { header: 'RPS', key: 'rps', width: 10, align: 'center', numFmt: '0.00' },
      { header: 'Min (ms)', key: 'minMs', width: 10, align: 'right', numFmt: '0.00' },
      { header: 'Avg (ms)', key: 'avgMs', width: 10, align: 'right', numFmt: '0.00' },
      { header: 'P50 (ms)', key: 'p50Ms', width: 10, align: 'right', numFmt: '0.00' },
      { header: 'P90 (ms)', key: 'p90Ms', width: 10, align: 'right', numFmt: '0.00' },
      { header: 'P95 (ms)', key: 'p95Ms', width: 10, align: 'right', numFmt: '0.00' },
      { header: 'P99 (ms)', key: 'p99Ms', width: 10, align: 'right', numFmt: '0.00' },
      { header: 'Max (ms)', key: 'maxMs', width: 10, align: 'right', numFmt: '0.00' },
      { header: 'Status Codes', key: 'statusBreakdown', width: 18, align: 'center' },
      { header: 'SLA', key: 'sla', width: 10, align: 'center', badge: true },
    ],
    endpointResults
  );

  // Sheet 3: Per-second time series
  const tsSheet = wb.addWorksheet('Time Series');
  addDataTable(
    tsSheet,
    [
      { header: 'Endpoint', key: 'endpoint', width: 26 },
      { header: 'Second #', key: 'second', width: 10, align: 'center' },
      { header: 'Requests / sec', key: 'requests', width: 15, align: 'center' },
      { header: 'Errors', key: 'errors', width: 10, align: 'center' },
      { header: 'Avg Latency (ms)', key: 'avgLatencyMs', width: 17, align: 'right', numFmt: '0.00' },
      { header: 'P95 Latency (ms)', key: 'p95LatencyMs', width: 17, align: 'right', numFmt: '0.00' },
    ],
    allTimeSeries
  );

  await saveWorkbook(wb, REPORT_PATH);

  const summaryData = {
    suite: 'Load & Performance Test',
    timestamp: new Date().toISOString(),
    baseUrl: BASE_URL,
    concurrency: CONCURRENCY,
    durationSec: DURATION_SEC,
    totalRequests,
    totalErrors,
    errorRatePct: overallErrorRatePct,
    avgRps,
    avgLatencyMs: overallAvgMs,
    p95LatencyMs: overallP95Ms,
    passedEndpoints,
    totalEndpoints: endpointResults.length,
    durationMs,
    reportPath: REPORT_PATH,
    status: overallSla,
  };
  writeJsonSummary(SUMMARY_JSON, summaryData);

  console.log(`\n[Load Test] Excel report saved: ${REPORT_PATH}`);
  console.log(`[Load Test] Overall SLA: ${overallSla}`);

  if (overallSla !== 'PASS') {
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error('[Load Test] Fatal error:', err);
  process.exit(1);
});
