/**
 * Builds a single master QA Excel workbook summarizing the latest JSON outputs
 * from Selenium E2E, Backend Security Audit (SAST), and Load Testing.
 * Outputs: tests/reports/ovacare-master-qa-report.xlsx
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  addDataTable,
  addSummaryTable,
  createWorkbook,
  ensureDir,
  saveWorkbook,
  styleTitleBanner,
} from './lib/excel-helper.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPORT_DIR = path.resolve(process.env.REPORT_DIR || path.join(__dirname, 'reports'));
const MASTER_PATH = path.join(REPORT_DIR, 'ovacare-master-qa-report.xlsx');

function readJsonIfExists(fileName) {
  const full = path.join(REPORT_DIR, fileName);
  if (!fs.existsSync(full)) return null;
  try {
    return JSON.parse(fs.readFileSync(full, 'utf8'));
  } catch {
    return null;
  }
}

async function main() {
  ensureDir(REPORT_DIR);

  const e2e = readJsonIfExists('selenium-e2e-summary.json');
  const sec = readJsonIfExists('backend-security-summary.json');
  const load = readJsonIfExists('load-test-summary.json');

  const overviewRows = [];

  if (e2e) {
    overviewRows.push({
      suite: e2e.suite,
      status: e2e.status,
      headline: `${e2e.passed} passed, ${e2e.failed} failed, ${e2e.skipped} skipped (${e2e.passRatePct}%)`,
      durationMs: e2e.durationMs,
      timestamp: e2e.timestamp,
      reportFile: path.basename(e2e.reportPath || 'selenium-e2e-report.xlsx'),
    });
  } else {
    overviewRows.push({
      suite: 'Selenium E2E Tests',
      status: 'SKIPPED',
      headline: 'No summary JSON found',
      durationMs: 0,
      timestamp: '',
      reportFile: 'selenium-e2e-report.xlsx',
    });
  }

  if (sec) {
    overviewRows.push({
      suite: sec.suite,
      status: sec.status,
      headline: `${sec.filesScanned} files scanned • ${sec.totalFindings} findings (C:${sec.critical} H:${sec.high} M:${sec.medium} L:${sec.low})`,
      durationMs: sec.durationMs,
      timestamp: sec.timestamp,
      reportFile: path.basename(sec.reportPath || 'backend-security-report.xlsx'),
    });
  } else {
    overviewRows.push({
      suite: 'Backend Security Audit (SAST)',
      status: 'SKIPPED',
      headline: 'No summary JSON found',
      durationMs: 0,
      timestamp: '',
      reportFile: 'backend-security-report.xlsx',
    });
  }

  if (load) {
    overviewRows.push({
      suite: load.suite,
      status: load.status,
      headline: `${load.totalRequests} reqs • ${load.avgRps} avg RPS • P95 ${load.p95LatencyMs}ms • Err ${load.errorRatePct}%`,
      durationMs: load.durationMs,
      timestamp: load.timestamp,
      reportFile: path.basename(load.reportPath || 'load-test-report.xlsx'),
    });
  } else {
    overviewRows.push({
      suite: 'Load & Performance Test',
      status: 'SKIPPED',
      headline: 'No summary JSON found',
      durationMs: 0,
      timestamp: '',
      reportFile: 'load-test-report.xlsx',
    });
  }

  const hasFail = overviewRows.some((r) => r.status === 'FAIL');
  const hasWarn = overviewRows.some((r) => r.status === 'WARN');
  const overallStatus = hasFail ? 'FAIL' : hasWarn ? 'WARN' : 'PASS';

  const wb = createWorkbook('OvaCare Master QA Report');
  const sheet = wb.addWorksheet('Executive Summary');

  styleTitleBanner(
    sheet,
    'OvaCare Master QA & Security Summary',
    `Consolidated results for Selenium E2E, PHP Static Security Audit & Load Testing • Generated ${new Date().toISOString()}`,
    6
  );

  addSummaryTable(sheet, 4, [
    ['Overall Pipeline Status', overallStatus, overallStatus],
    ['Selenium E2E Status', e2e?.status || 'SKIPPED', e2e?.status || 'SKIPPED'],
    ['Security Audit Status', sec?.status || 'SKIPPED', sec?.status || 'SKIPPED'],
    ['Load Test SLA Status', load?.status || 'SKIPPED', load?.status || 'SKIPPED'],
    ['Report Directory', REPORT_DIR],
  ]);

  addDataTable(
    sheet,
    [
      { header: 'Test Suite', key: 'suite', width: 30 },
      { header: 'Status', key: 'status', width: 12, align: 'center', badge: true },
      { header: 'Key Metrics', key: 'headline', width: 52 },
      { header: 'Duration (ms)', key: 'durationMs', width: 14, align: 'right' },
      { header: 'Timestamp (UTC)', key: 'timestamp', width: 24, align: 'center' },
      { header: 'Detailed Report', key: 'reportFile', width: 30 },
    ],
    overviewRows,
    { headerRowIndex: 12, autoFilter: false }
  );
  sheet.views = [{ state: 'normal' }];

  await saveWorkbook(wb, MASTER_PATH);
  console.log(`[Master Report] Excel report saved: ${MASTER_PATH} (Overall: ${overallStatus})`);

  // Optionally append a clean Markdown summary in GitHub Actions
  if (process.env.GITHUB_STEP_SUMMARY) {
    const mdLines = [
      '## OvaCare QA & Security Excel Reports',
      '',
      `**Overall Status:** \`${overallStatus}\``,
      '',
      '| Suite | Status | Key Metrics | Excel Report |',
      '| --- | --- | --- | --- |',
      ...overviewRows.map((r) => `| ${r.suite} | **${r.status}** | ${r.headline} | \`${r.reportFile}\` |`),
      '',
      '> Download all `.xlsx` workbooks (and any failure screenshots) from the **Artifacts** section of this workflow run.',
      '',
    ];
    fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, mdLines.join('\n'), 'utf8');
  }
}

main().catch((err) => {
  console.error('[Master Report] Fatal error:', err);
  process.exit(1);
});
