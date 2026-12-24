# OvaCare QA Automation Suite

Automated **Selenium WebDriver E2E**, **defensive PHP backend static security audit (SAST)**, and **Node.js load tests**, each generating styled Excel (`.xlsx`) reports.

## Generated Excel Reports

All reports are written to `tests/reports/`:

| File | Description |
| --- | --- |
| `selenium-e2e-report.xlsx` | E2E test summary, pass/fail/skipped cases, durations, and screenshot links |
| `backend-security-report.xlsx` | Defensive static audit of PHP backend files (OWASP category, severity, line, redacted context, remediation) |
| `load-test-report.xlsx` | Endpoint latency percentiles (Min/Avg/P50/P90/P95/P99/Max), RPS, error rate, SLA, and per-second time series |
| `ovacare-master-qa-report.xlsx` | Executive summary workbook combining all three suites |

## Run Locally

```bash
cd /Applications/XAMPP/xamppfiles/htdocs/ovacare_api/tests
npm install

# 1. Defensive PHP backend static security audit
npm run test:security

# 2. Selenium E2E tests (expects ovacare-web running on BASE_URL)
BASE_URL=http://localhost:5173 HEADLESS=true npm run test:e2e

# 3. Node.js load test (safe conservative defaults: 5 workers, 10s/endpoint)
BASE_URL=http://localhost:5173 CONCURRENCY=5 DURATION_SEC=10 npm run test:load

# Optional: include read-only PHP API endpoint in load test
BASE_URL=http://localhost:5173 API_BASE_URL=http://localhost/ovacare_api npm run test:load

# Run all suites + master workbook
BASE_URL=http://localhost:5173 npm run test:all
```

### Optional Authenticated E2E Tests

To enable `TC-15` (Patient login) and `TC-16` (Doctor login) against your running PHP/MySQL backend:

```bash
TEST_PATIENT_EMAIL="patient@example.com" \
TEST_PATIENT_PASSWORD="your-password" \
TEST_DOCTOR_EMAIL="doctor@example.com" \
TEST_DOCTOR_PASSWORD="your-password" \
BASE_URL=http://localhost:5173 npm run test:e2e
```

In GitHub Actions, store those four values as **Repository Secrets** (`Settings → Secrets and variables → Actions`).

## Download Excel Reports from GitHub Actions

1. Push to `main` (or trigger **Actions → OvaCare QA & Excel Reports → Run workflow**).
2. Open the completed workflow run.
3. Scroll to the **Artifacts** section at the bottom.
4. Click **`ovacare-qa-excel-reports-<run_number>`** to download a `.zip` containing all four `.xlsx` workbooks (plus any failure screenshots).
