/**
 * Runs all OvaCare QA suites (Security Audit, Selenium E2E, Load Test)
 * without stopping early, then builds the consolidated master Excel report.
 */
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const steps = [
  { name: 'Backend Security Audit (SAST)', script: 'security/backend-audit.mjs' },
  { name: 'Selenium E2E Tests', script: 'e2e/selenium.test.mjs' },
  { name: 'Load & Performance Test', script: 'load/load-test.mjs' },
  { name: 'Master QA Report Builder', script: 'build-master-report.mjs' },
];

let failed = false;

for (const step of steps) {
  console.log(`\n==================== ${step.name} ====================`);
  const res = spawnSync(process.execPath, [path.join(__dirname, step.script)], {
    stdio: 'inherit',
    env: process.env,
  });
  if (res.status !== 0) {
    failed = true;
    console.warn(`[Runner] ${step.name} exited with code ${res.status}`);
  }
}

process.exit(failed ? 1 : 0);
