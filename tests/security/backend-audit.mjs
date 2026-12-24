/**
 * OvaCare Backend Defensive Static Security Audit (SAST)
 *
 * Scans PHP source files for common OWASP vulnerabilities and security
 * misconfigurations without sending attack payloads or exposing secret values.
 * Outputs: tests/reports/backend-security-report.xlsx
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
  writeJsonSummary,
} from '../lib/excel-helper.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(process.env.BACKEND_DIR || path.join(__dirname, '..', '..'));
const REPORT_DIR = path.resolve(process.env.REPORT_DIR || path.join(__dirname, '..', 'reports'));
const REPORT_PATH = path.join(REPORT_DIR, 'backend-security-report.xlsx');
const SUMMARY_JSON = path.join(REPORT_DIR, 'backend-security-summary.json');

const IGNORED_DIRS = new Set(['node_modules', '.git', 'vendor', 'tests', 'uploads', 'ovacare-web', 'dist', '.github']);

// Endpoints intentionally accessible without an active login session
const PUBLIC_ENDPOINTS = new Set(['login.php', 'signup.php', 'config.php', 'get_videos.php']);

function collectPhpFiles(dir, acc = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (IGNORED_DIRS.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      collectPhpFiles(full, acc);
    } else if (entry.isFile() && entry.name.toLowerCase().endsWith('.php')) {
      acc.push(full);
    }
  }
  return acc.sort();
}

function maskSecrets(line) {
  let masked = line.trim();
  // Redact common credential assignment literals so reports never leak secrets
  masked = masked.replace(
    /(\$(?:password|pass|pwd|secret|api_?key|token)\s*=\s*)(['"])[^'"]*\2/gi,
    '$1$2[REDACTED]$2'
  );
  masked = masked.replace(
    /(define\s*\(\s*['"][^'"]*(?:PASS|SECRET|KEY|TOKEN)[^'"]*['"]\s*,\s*)(['"])[^'"]*\2/gi,
    '$1$2[REDACTED]$2'
  );
  return masked.slice(0, 180);
}

function findLineNumber(content, regex) {
  const lines = content.split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    if (regex.test(lines[i])) return i + 1;
  }
  return 1;
}

function findAllMatchingLines(content, regex) {
  const lines = content.split(/\r?\n/);
  const matches = [];
  for (let i = 0; i < lines.length; i++) {
    const trimmed = lines[i].trim();
    if (trimmed.startsWith('//') || trimmed.startsWith('*') || trimmed.startsWith('#')) continue;
    if (regex.test(lines[i])) {
      matches.push({ line: i + 1, text: maskSecrets(lines[i]) });
    }
  }
  return matches;
}

function analyzeFile(filePath) {
  const relPath = path.relative(REPO_ROOT, filePath).replace(/\\/g, '/');
  const fileName = path.basename(filePath);
  const content = fs.readFileSync(filePath, 'utf8');
  const lines = content.split(/\r?\n/);
  const findings = [];

  const usesPreparedStmt = /mysqli_prepare|->prepare\s*\(/.test(content);
  const hasSessionStart = /session_start\s*\(/.test(content);
  const checksSessionUser = /\$_SESSION\s*\[\s*['"]user_id['"]\s*\]/.test(content);
  const isPublic = PUBLIC_ENDPOINTS.has(fileName);
  const isConfigFile = fileName === 'config.php';
  const handlesUploads = /\$_FILES\s*\[/.test(content);

  const push = (ruleId, severity, owasp, title, line, context, remediation) => {
    findings.push({
      ruleId,
      file: relPath,
      line,
      severity,
      owasp,
      title,
      context: context || '',
      remediation,
    });
  };

  // 1. Unauthenticated password reset check
  if (/reset_password/i.test(fileName) && /UPDATE\s+users\s+SET\s+password/i.test(content)) {
    const hasTokenCheck = /token|otp|verification|reset_code/i.test(content);
    if (!hasTokenCheck && !checksSessionUser) {
      push(
        'SEC-AUTH-02',
        'Critical',
        'A07:2021 Identification & Auth Failures',
        'Unauthenticated password reset without verification token/OTP',
        findLineNumber(content, /UPDATE\s+users\s+SET\s+password/i),
        'Updates user password by email without verifying a signed reset token, OTP, or active session.',
        'Require a cryptographically random, single-use, expiring reset token sent to the user email (or verify current password for authenticated sessions).'
      );
    }
  }

  // 2. Missing session authentication on non-public endpoints
  if (!isPublic && (!hasSessionStart || !checksSessionUser)) {
    push(
      'SEC-AUTH-01',
      'High',
      'A01:2021 Broken Access Control',
      'Endpoint lacks server-side session verification',
      1,
      hasSessionStart
        ? 'Calls session_start() but does not verify $_SESSION["user_id"].'
        : 'Does not call session_start() or check $_SESSION["user_id"] before processing request.',
      'Start the session, return HTTP 401 when $_SESSION["user_id"] is missing, and derive the acting user ID from the server session rather than client parameters.'
    );
  }

  // 3. IDOR / trusting client-supplied user identifiers without session binding
  const acceptsClientId = /\$_(?:POST|GET|REQUEST)\s*\[\s*['"](?:user_id|patient_id|doctor_id)['"]\s*\]|\$data\s*\[\s*['"](?:user_id|patient_id|doctor_id)['"]\s*\]/.test(
    content
  );
  if (!isPublic && acceptsClientId && !checksSessionUser) {
    push(
      'SEC-IDOR-01',
      'High',
      'A01:2021 Broken Access Control',
      'Trusts client-supplied user/patient/doctor ID without ownership check',
      findLineNumber(content, /user_id|patient_id|doctor_id/),
      maskSecrets(lines[findLineNumber(content, /user_id|patient_id|doctor_id/) - 1] || ''),
      'Use $_SESSION["user_id"] for the authenticated actor and verify ownership or doctor-patient assignment before reading/modifying/deleting records.'
    );
  }

  // 4. Dangerous dynamic execution functions
  for (const m of findAllMatchingLines(content, /\b(eval|exec|shell_exec|system|passthru|proc_open|popen)\s*\(/)) {
    push(
      'SEC-EXEC-01',
      'Critical',
      'A03:2021 Injection',
      'Potentially dangerous command/code execution function detected',
      m.line,
      m.text,
      'Remove dynamic code/shell execution. Use native PHP APIs or strictly allowlisted operations with escaped arguments if unavoidable.'
    );
  }

  // 5. Weak password hashing / plaintext checks
  for (const m of findAllMatchingLines(content, /\b(md5|sha1)\s*\([^)]*pass/i)) {
    push(
      'SEC-CRYPTO-01',
      'Critical',
      'A02:2021 Cryptographic Failures',
      'Weak hash function used on password material',
      m.line,
      m.text,
      'Use password_hash($password, PASSWORD_DEFAULT) / PASSWORD_BCRYPT and password_verify().'
    );
  }

  // 6. Possible SQL injection: direct mysqli_query with variable interpolation/concat
  for (const m of findAllMatchingLines(
    content,
    /mysqli_query\s*\([^)]*(?:\$[a-zA-Z_]+|\.\s*\$)|->query\s*\([^)]*(?:\$[a-zA-Z_]+|\.\s*\$)/
  )) {
    if (/mysqli_query\s*\(\s*\$conn\s*,\s*['"][A-Z\s]+['"]\s*\)/.test(m.text)) continue;
    push(
      'SEC-SQLI-01',
      'Critical',
      'A03:2021 Injection',
      'Unparameterized SQL query with dynamic variable',
      m.line,
      m.text,
      'Replace dynamic query strings with prepared statements (mysqli_prepare + mysqli_stmt_bind_param).'
    );
  }

  // 7. Unescaped reflected input (XSS risk)
  for (const m of findAllMatchingLines(content, /\becho\b[^;]*\$_(?:GET|POST|REQUEST)\s*\[/)) {
    if (/htmlspecialchars|json_encode/.test(m.text)) continue;
    push(
      'SEC-XSS-01',
      'High',
      'A03:2021 Injection',
      'Direct output of request input without escaping',
      m.line,
      m.text,
      'Encode output with htmlspecialchars($val, ENT_QUOTES, "UTF-8") for HTML or return structured JSON via json_encode().'
    );
  }

  // 8. File upload checks
  if (handlesUploads) {
    for (const m of findAllMatchingLines(content, /\$_FILES\s*\[[^\]]+\]\s*\[\s*['"]type['"]\s*\]/)) {
      push(
        'SEC-FILE-01',
        'High',
        'A04:2021 Insecure Design',
        'File upload validates client-supplied MIME header instead of server inspection',
        m.line,
        m.text,
        'Inspect file contents server-side using finfo_file(FILEINFO_MIME_TYPE) and enforce an allowlist of extensions and MIME types.'
      );
    }

    const usesRawExt = findAllMatchingLines(content, /PATHINFO_EXTENSION/);
    const hasExtAllowlist = /allowedExt|allowed_ext|\[\s*['"]pdf['"]|in_array\s*\(\s*strtolower\s*\(\s*\$ext/i.test(content);
    if (usesRawExt.length > 0 && !hasExtAllowlist) {
      push(
        'SEC-FILE-02',
        'High',
        'A04:2021 Insecure Design',
        'File upload uses client filename extension without allowlist',
        usesRawExt[0].line,
        usesRawExt[0].text,
        'Map validated MIME types to safe hardcoded extensions (e.g., application/pdf => .pdf) and store uploaded files outside the web root or disable script execution in uploads/.'
      );
    }

    const hasSizeLimit = /['"]size['"]\s*>\s*|max.*size|MAX_FILE_SIZE/i.test(content);
    if (!hasSizeLimit) {
      push(
        'SEC-FILE-03',
        'Medium',
        'A05:2021 Security Misconfiguration',
        'File upload lacks explicit server-side size limit check',
        findLineNumber(content, /\$_FILES\s*\[/),
        'No explicit file size threshold comparison found before move_uploaded_file().',
        'Enforce a strict maximum byte size (e.g., 10 MB for reports, 50 MB for videos) before persisting uploads.'
      );
    }

    if (!/is_uploaded_file|move_uploaded_file/.test(content)) {
      push(
        'SEC-FILE-04',
        'Medium',
        'A04:2021 Insecure Design',
        'Upload handler does not use move_uploaded_file()',
        findLineNumber(content, /\$_FILES\s*\[/),
        '',
        'Use move_uploaded_file() to ensure only legitimately uploaded temp files are moved.'
      );
    }
  }

  // 9. Unsafe file deletion without realpath containment check
  for (const m of findAllMatchingLines(content, /\bunlink\s*\(/)) {
    if (!/realpath\s*\(/.test(content)) {
      push(
        'SEC-DEL-01',
        'High',
        'A01:2021 Broken Access Control',
        'File deletion without realpath() directory containment check',
        m.line,
        m.text,
        'Resolve the target path with realpath() and verify it starts with the expected uploads/ base directory before calling unlink().'
      );
    }
  }

  // 10. Permissive CORS wildcard
  for (const m of findAllMatchingLines(content, /Access-Control-Allow-Origin\s*:\s*\*/i)) {
    push(
      'SEC-CORS-01',
      'Medium',
      'A05:2021 Security Misconfiguration',
      'Wildcard CORS header (Access-Control-Allow-Origin: *)',
      m.line,
      m.text,
      'Restrict Access-Control-Allow-Origin to an explicit allowlist of trusted frontend origins.'
    );
  }

  // 11. Internal error / DB message disclosure
  for (const m of findAllMatchingLines(content, /\$e->getMessage\s*\(|mysqli_error\s*\(|mysqli_connect_error\s*\(/)) {
    if (/error_log\s*\(/.test(m.text)) continue;
    push(
      'SEC-ERR-01',
      'Medium',
      'A09:2021 Security Logging & Monitoring',
      'Internal exception or database error exposed to client',
      m.line,
      m.text,
      'Log detailed exceptions server-side with error_log() and return a generic error message to the client.'
    );
  }

  // 12. Unvalidated HTTP_HOST used in constructed URLs
  for (const m of findAllMatchingLines(content, /\$_SERVER\s*\[\s*['"]HTTP_HOST['"]\s*\]/)) {
    push(
      'SEC-HOST-01',
      'Medium',
      'A05:2021 Security Misconfiguration',
      'Constructs URLs from unvalidated HTTP_HOST header',
      m.line,
      m.text,
      'Configure a canonical APP_BASE_URL environment/config value instead of trusting the incoming Host header.'
    );
  }

  // 13. Hardcoded DB configuration credentials warning (redacted)
  if (isConfigFile && /\$(?:pass|password|db_pass)\s*=/i.test(content)) {
    push(
      'SEC-CONFIG-01',
      'Medium',
      'A05:2021 Security Misconfiguration',
      'Database connection settings hardcoded in source file',
      findLineNumber(content, /\$(?:pass|password|db_pass)\s*=/i),
      'Credential assignment detected (value redacted).',
      'Load DB host, username, password, and database name from environment variables (getenv()) or an untracked config file listed in .gitignore.'
    );
  }

  // 14. Sensitive action accepts GET fallback
  if (/(delete_|update_|reset_|submit_|upload_)/i.test(fileName) && /\$_GET\s*\[/.test(content)) {
    push(
      'SEC-METHOD-01',
      'Low',
      'A05:2021 Security Misconfiguration',
      'State-changing endpoint accepts parameters via HTTP GET',
      findLineNumber(content, /\$_GET\s*\[/),
      maskSecrets(lines[findLineNumber(content, /\$_GET\s*\[/) - 1] || ''),
      'Enforce POST/DELETE HTTP methods only for state-changing operations and reject GET requests with HTTP 405.'
    );
  }

  // 15. Missing X-Content-Type-Options header on JSON API files
  if (!isConfigFile && !/X-Content-Type-Options/i.test(content)) {
    push(
      'SEC-HEADER-01',
      'Low',
      'A05:2021 Security Misconfiguration',
      'Missing X-Content-Type-Options: nosniff response header',
      1,
      'Consider adding header("X-Content-Type-Options: nosniff"); in a shared API bootstrap.',
      'Send standard security headers (X-Content-Type-Options: nosniff, X-Frame-Options: DENY, Cache-Control: no-store) from config.php or Apache/Nginx config.'
    );
  }

  // 16. Display errors enabled check
  for (const m of findAllMatchingLines(content, /ini_set\s*\(\s*['"]display_errors['"]\s*,\s*['"]?1/i)) {
    push(
      'SEC-ERR-02',
      'Medium',
      'A05:2021 Security Misconfiguration',
      'PHP display_errors is enabled in source code',
      m.line,
      m.text,
      'Set display_errors to 0 in production and log errors to a server-side log file.'
    );
  }

  const countBy = (sev) => findings.filter((f) => f.severity === sev).length;

  return {
    file: relPath,
    lines: lines.length,
    usesPreparedStmt: usesPreparedStmt ? 'Yes' : 'No',
    checksSession: checksSessionUser ? 'Yes' : isPublic ? 'N/A (Public)' : 'No',
    critical: countBy('Critical'),
    high: countBy('High'),
    medium: countBy('Medium'),
    low: countBy('Low'),
    totalFindings: findings.length,
    findings,
  };
}

async function main() {
  const start = Date.now();
  ensureDir(REPORT_DIR);

  const phpFiles = collectPhpFiles(REPO_ROOT);
  const fileResults = phpFiles.map(analyzeFile);
  const allFindings = fileResults
    .flatMap((r) => r.findings)
    .sort((a, b) => {
      const order = { Critical: 0, High: 1, Medium: 2, Low: 3, Info: 4 };
      return (order[a.severity] ?? 9) - (order[b.severity] ?? 9) || a.file.localeCompare(b.file) || a.line - b.line;
    })
    .map((f, idx) => ({ id: `F-${String(idx + 1).padStart(3, '0')}`, ...f }));

  const counts = {
    critical: allFindings.filter((f) => f.severity === 'Critical').length,
    high: allFindings.filter((f) => f.severity === 'High').length,
    medium: allFindings.filter((f) => f.severity === 'Medium').length,
    low: allFindings.filter((f) => f.severity === 'Low').length,
  };
  const durationMs = Date.now() - start;

  const wb = createWorkbook('OvaCare Backend Security Audit Report');

  // Sheet 1: Summary
  const summarySheet = wb.addWorksheet('Summary');
  styleTitleBanner(
    summarySheet,
    'OvaCare Backend Static Security Audit (SAST)',
    `Defensive code review of PHP backend files • Generated ${new Date().toISOString()}`,
    4
  );

  addSummaryTable(summarySheet, 4, [
    ['Target Directory', REPO_ROOT],
    ['PHP Files Scanned', phpFiles.length],
    ['Total Findings', allFindings.length],
    ['Critical Severity', counts.critical, counts.critical > 0 ? 'CRITICAL' : 'PASS'],
    ['High Severity', counts.high, counts.high > 0 ? 'HIGH' : 'PASS'],
    ['Medium Severity', counts.medium, counts.medium > 0 ? 'MEDIUM' : 'PASS'],
    ['Low Severity', counts.low, counts.low > 0 ? 'LOW' : 'PASS'],
    ['Files Using Prepared Statements', fileResults.filter((r) => r.usesPreparedStmt === 'Yes').length],
    ['Non-Public Files Missing Session Auth', fileResults.filter((r) => r.checksSession === 'No').length],
    ['Scan Duration (ms)', durationMs],
    ['Audit Mode', 'Defensive Static Analysis (No Live Exploits)'],
  ]);

  // OWASP breakdown below summary
  const owaspCounts = {};
  for (const f of allFindings) {
    owaspCounts[f.owasp] = (owaspCounts[f.owasp] || 0) + 1;
  }
  const owaspRows = Object.entries(owaspCounts)
    .sort((a, b) => b[1] - a[1])
    .map(([category, count]) => ({ category, count }));

  addDataTable(
    summarySheet,
    [
      { header: 'OWASP Category', key: 'category', width: 42 },
      { header: 'Findings Count', key: 'count', width: 18, align: 'center' },
    ],
    owaspRows,
    { headerRowIndex: 17, autoFilter: false }
  );
  summarySheet.views = [{ state: 'normal' }];

  // Sheet 2: Findings
  const findingsSheet = wb.addWorksheet('Findings');
  addDataTable(
    findingsSheet,
    [
      { header: 'ID', key: 'id', width: 9, align: 'center' },
      { header: 'Rule ID', key: 'ruleId', width: 15, align: 'center' },
      { header: 'Severity', key: 'severity', width: 12, align: 'center', badge: true },
      { header: 'File', key: 'file', width: 30 },
      { header: 'Line', key: 'line', width: 8, align: 'center' },
      { header: 'OWASP Category', key: 'owasp', width: 30 },
      { header: 'Finding Title', key: 'title', width: 38 },
      { header: 'Context (Redacted)', key: 'context', width: 40 },
      { header: 'Recommended Remediation', key: 'remediation', width: 48 },
    ],
    allFindings
  );

  // Sheet 3: File Coverage
  const coverageSheet = wb.addWorksheet('File Coverage');
  addDataTable(
    coverageSheet,
    [
      { header: 'PHP File', key: 'file', width: 34 },
      { header: 'Lines', key: 'lines', width: 10, align: 'center' },
      { header: 'Prepared Stmts', key: 'usesPreparedStmt', width: 16, align: 'center', badge: true },
      { header: 'Session Check', key: 'checksSession', width: 16, align: 'center' },
      { header: 'Critical', key: 'critical', width: 10, align: 'center' },
      { header: 'High', key: 'high', width: 10, align: 'center' },
      { header: 'Medium', key: 'medium', width: 10, align: 'center' },
      { header: 'Low', key: 'low', width: 10, align: 'center' },
      { header: 'Total Findings', key: 'totalFindings', width: 14, align: 'center' },
    ],
    fileResults
  );

  await saveWorkbook(wb, REPORT_PATH);

  const summaryData = {
    suite: 'Backend Security Audit (SAST)',
    timestamp: new Date().toISOString(),
    filesScanned: phpFiles.length,
    totalFindings: allFindings.length,
    ...counts,
    durationMs,
    reportPath: REPORT_PATH,
    status: counts.critical > 0 ? 'WARN' : 'PASS',
  };
  writeJsonSummary(SUMMARY_JSON, summaryData);

  console.log(`\n[Security Audit] Scanned ${phpFiles.length} PHP files in ${durationMs}ms`);
  console.log(
    `[Security Audit] Findings: ${allFindings.length} total (Critical: ${counts.critical}, High: ${counts.high}, Medium: ${counts.medium}, Low: ${counts.low})`
  );
  console.log(`[Security Audit] Excel report saved: ${REPORT_PATH}`);

  if (process.argv.includes('--fail-on=critical') && counts.critical > 0) {
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error('[Security Audit] Fatal error:', err);
  process.exit(1);
});
