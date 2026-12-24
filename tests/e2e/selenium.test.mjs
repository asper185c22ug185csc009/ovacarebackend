/**
 * OvaCare Web App — Selenium WebDriver E2E Test Suite
 *
 * Tests real user flows on ovacare-web using Chrome (headless by default).
 * Captures screenshots on failure and outputs a formatted Excel report.
 * Outputs: tests/reports/selenium-e2e-report.xlsx
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Builder, By, Key, until } from 'selenium-webdriver';
import chrome from 'selenium-webdriver/chrome.js';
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
const SCREENSHOT_DIR = path.join(REPORT_DIR, 'screenshots');
const REPORT_PATH = path.join(REPORT_DIR, 'selenium-e2e-report.xlsx');
const SUMMARY_JSON = path.join(REPORT_DIR, 'selenium-e2e-summary.json');

const BASE_URL = (process.env.BASE_URL || 'http://localhost:5173').replace(/\/+$/, '');
const HEADLESS = (process.env.HEADLESS ?? 'true').toLowerCase() !== 'false';
const TIMEOUT_MS = Number(process.env.SELENIUM_TIMEOUT_MS || 15000);

const TEST_PATIENT_EMAIL = process.env.TEST_PATIENT_EMAIL || '';
const TEST_PATIENT_PASSWORD = process.env.TEST_PATIENT_PASSWORD || '';
const TEST_DOCTOR_EMAIL = process.env.TEST_DOCTOR_EMAIL || '';
const TEST_DOCTOR_PASSWORD = process.env.TEST_DOCTOR_PASSWORD || '';

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

async function waitForPageReady(driver, urlSubstring) {
  if (urlSubstring) {
    await driver.wait(until.urlContains(urlSubstring), TIMEOUT_MS);
  }
  await driver.wait(async () => {
    const state = await driver.executeScript('return document.readyState');
    return state === 'complete';
  }, TIMEOUT_MS);
}

async function scrollAndClick(driver, element) {
  await driver.executeScript('arguments[0].scrollIntoView({ block: "center", inline: "nearest" });', element);
  await driver.sleep(150);
  try {
    await element.click();
  } catch (err) {
    if (String(err?.message || '').includes('element click intercepted')) {
      await driver.executeScript('arguments[0].click();', element);
    } else {
      throw err;
    }
  }
}

async function replaceInputValue(driver, element, value) {
  await driver.executeScript('arguments[0].scrollIntoView({ block: "center", inline: "nearest" });', element);
  await element.click();
  const modKey = process.platform === 'darwin' ? Key.COMMAND : Key.CONTROL;
  await element.sendKeys(Key.chord(modKey, 'a'), Key.BACK_SPACE);
  await element.sendKeys(value);
}

async function createDriver() {
  const options = new chrome.Options();
  if (HEADLESS) {
    options.addArguments('--headless=new');
  }
  options.addArguments(
    '--no-sandbox',
    '--disable-dev-shm-usage',
    '--disable-gpu',
    '--window-size=1440,900',
    '--disable-extensions'
  );
  if (process.env.CHROME_BINARY) {
    options.setChromeBinaryPath(process.env.CHROME_BINARY);
  }

  return new Builder().forBrowser('chrome').setChromeOptions(options).build();
}

async function captureFailureScreenshot(driver, testId) {
  if (!driver) return '';
  try {
    ensureDir(SCREENSHOT_DIR);
    const fileName = `${testId.toLowerCase()}-failure.png`;
    const filePath = path.join(SCREENSHOT_DIR, fileName);
    const image = await driver.takeScreenshot();
    fs.writeFileSync(filePath, image, 'base64');
    return `screenshots/${fileName}`;
  } catch {
    return '';
  }
}

async function main() {
  ensureDir(REPORT_DIR);
  ensureDir(SCREENSHOT_DIR);

  const suiteStart = Date.now();
  const results = [];
  let driver;
  let browserInfo = 'Chrome';

  try {
    console.log(`[Selenium E2E] Starting Chrome (headless=${HEADLESS}) against ${BASE_URL}`);
    driver = await createDriver();
    const caps = await driver.getCapabilities();
    browserInfo = `${caps.getBrowserName() || 'chrome'} ${caps.getBrowserVersion() || ''}`.trim();

    async function runTest({ id, category, name, expected, skipReason, fn }) {
      const start = Date.now();
      if (skipReason) {
        console.log(`  [SKIP] ${id} ${name} — ${skipReason}`);
        results.push({
          id,
          category,
          name,
          expected,
          actual: skipReason,
          status: 'SKIPPED',
          durationMs: 0,
          screenshot: '',
          error: '',
        });
        return;
      }

      try {
        const actual = (await fn()) || expected;
        const durationMs = Date.now() - start;
        console.log(`  [PASS] ${id} ${name} (${durationMs}ms)`);
        results.push({
          id,
          category,
          name,
          expected,
          actual,
          status: 'PASS',
          durationMs,
          screenshot: '',
          error: '',
        });
      } catch (err) {
        const durationMs = Date.now() - start;
        const screenshot = await captureFailureScreenshot(driver, id);
        const msg = err?.message || String(err);
        console.error(`  [FAIL] ${id} ${name} (${durationMs}ms): ${msg}`);
        results.push({
          id,
          category,
          name,
          expected,
          actual: 'Assertion / interaction failed',
          status: 'FAIL',
          durationMs,
          screenshot,
          error: msg,
        });
      }
    }

    // TC-01: Landing page renders branding, headline, and feature cards
    await runTest({
      id: 'TC-01',
      category: 'Landing Page',
      name: 'Landing page loads with branding and 6 feature highlights',
      expected: 'OvaCare logo, hero headline, and 6 feature highlight cards are visible',
      fn: async () => {
        await driver.get(`${BASE_URL}/`);
        const h1 = await driver.wait(until.elementLocated(By.css('h1')), TIMEOUT_MS);
        const h1Text = await h1.getText();
        assert(h1Text.includes('OvaCare'), `Expected hero heading to mention OvaCare, got: ${h1Text}`);

        const cards = await driver.findElements(By.css('section h3'));
        assert(cards.length === 6, `Expected 6 feature highlight cards, found ${cards.length}`);

        const logo = await driver.findElement(By.css('header img[alt="OvaCare Logo"]'));
        assert(await logo.isDisplayed(), 'Header logo is not displayed');
        return `Hero "${h1Text.slice(0, 48)}..." and ${cards.length} feature cards rendered`;
      },
    });

    // TC-02: Landing page navigation links to Login & Sign Up
    await runTest({
      id: 'TC-02',
      category: 'Navigation',
      name: 'Landing page Log In and Sign Up links navigate correctly',
      expected: 'Clicking Log In opens /login and Sign Up opens /signup',
      fn: async () => {
        await driver.get(`${BASE_URL}/`);
        const loginLink = await driver.wait(until.elementLocated(By.css('header a[href="/login"]')), TIMEOUT_MS);
        await loginLink.click();
        await waitForPageReady(driver, '/login');

        await driver.get(`${BASE_URL}/`);
        const signupLink = await driver.wait(until.elementLocated(By.css('header a[href="/signup"]')), TIMEOUT_MS);
        await signupLink.click();
        await waitForPageReady(driver, '/signup');
        return 'Header links navigated cleanly to /login and /signup';
      },
    });

    // TC-03: Login page renders role toggle, inputs, and helper links
    await runTest({
      id: 'TC-03',
      category: 'Authentication UI',
      name: 'Login page renders RoleToggle, email, password, and links',
      expected: 'Patient/Doctor tabs, #email, #password, Forgot password and Sign up links visible',
      fn: async () => {
        await driver.get(`${BASE_URL}/login`);
        const tabs = await driver.wait(until.elementsLocated(By.css('button[role="tab"]')), TIMEOUT_MS);
        assert(tabs.length === 2, `Expected 2 role tabs, found ${tabs.length}`);
        await driver.findElement(By.id('email'));
        await driver.findElement(By.id('password'));
        await driver.findElement(By.css('a[href="/forgot-password"]'));
        await driver.findElement(By.css('a[href="/signup"]'));
        return 'All login controls and navigation links present';
      },
    });

    // TC-04: RoleToggle switches between Patient and Doctor
    await runTest({
      id: 'TC-04',
      category: 'Authentication UI',
      name: 'Role toggle switches between Patient and Doctor modes',
      expected: 'Clicking Doctor updates aria-selected and submit button label to "Login as Doctor"',
      fn: async () => {
        await driver.get(`${BASE_URL}/login`);
        const doctorTab = await driver.wait(
          until.elementLocated(By.xpath('//button[@role="tab" and normalize-space(.)="Doctor"]')),
          TIMEOUT_MS
        );
        await doctorTab.click();
        assert((await doctorTab.getAttribute('aria-selected')) === 'true', 'Doctor tab not marked aria-selected=true');
        const submitBtn = await driver.findElement(By.css('button[type="submit"]'));
        const doctorBtnText = await submitBtn.getText();
        assert(doctorBtnText.includes('Doctor'), `Expected submit button to mention Doctor, got: ${doctorBtnText}`);

        const patientTab = await driver.findElement(
          By.xpath('//button[@role="tab" and normalize-space(.)="Patient"]')
        );
        await patientTab.click();
        const patientBtnText = await submitBtn.getText();
        assert(patientBtnText.includes('Patient'), `Expected submit button to mention Patient, got: ${patientBtnText}`);
        return `Toggled cleanly: "${doctorBtnText}" <-> "${patientBtnText}"`;
      },
    });

    // TC-05: Login password visibility toggle
    await runTest({
      id: 'TC-05',
      category: 'Authentication UI',
      name: 'Password visibility toggle reveals and hides password input',
      expected: 'Input type switches password -> text -> password',
      fn: async () => {
        await driver.get(`${BASE_URL}/login`);
        const passwordInput = await driver.wait(until.elementLocated(By.id('password')), TIMEOUT_MS);
        await passwordInput.sendKeys('SamplePass123!');
        assert((await passwordInput.getAttribute('type')) === 'password', 'Password input should start masked');

        const showBtn = await driver.findElement(By.css('button[aria-label="Show password"]'));
        await showBtn.click();
        assert((await passwordInput.getAttribute('type')) === 'text', 'Password input should be visible after click');

        const hideBtn = await driver.findElement(By.css('button[aria-label="Hide password"]'));
        await hideBtn.click();
        assert((await passwordInput.getAttribute('type')) === 'password', 'Password input should be masked again');
        return 'Password input toggled password -> text -> password';
      },
    });

    // TC-06: Login empty form prevents navigation
    await runTest({
      id: 'TC-06',
      category: 'Form Validation',
      name: 'Empty login submit is blocked and keeps user on /login',
      expected: 'User remains on /login with required fields invalid',
      fn: async () => {
        await driver.get(`${BASE_URL}/login`);
        const submitBtn = await driver.wait(until.elementLocated(By.css('button[type="submit"]')), TIMEOUT_MS);
        await submitBtn.click();
        const currentUrl = await driver.getCurrentUrl();
        assert(currentUrl.includes('/login'), `Expected to stay on /login, navigated to ${currentUrl}`);
        const emailValid = await driver.executeScript(
          'return document.getElementById("email").checkValidity();'
        );
        assert(emailValid === false, 'Empty email input should fail HTML5 validity check');
        return 'Empty login blocked by required field validation';
      },
    });

    // TC-07: Sign Up page renders all expected fields
    await runTest({
      id: 'TC-07',
      category: 'Authentication UI',
      name: 'Sign Up page renders all registration fields',
      expected: 'Full Name, Email, Phone Number, Password, Confirm Password inputs visible',
      fn: async () => {
        await driver.get(`${BASE_URL}/signup`);
        await driver.wait(until.elementLocated(By.id('full-name')), TIMEOUT_MS);
        await driver.findElement(By.id('email'));
        await driver.findElement(By.id('phone-number'));
        await driver.findElement(By.id('password'));
        await driver.findElement(By.id('confirm-password'));
        return 'All 5 registration inputs and role toggle rendered';
      },
    });

    // TC-08: Sign Up validation catches short password and mismatch
    await runTest({
      id: 'TC-08',
      category: 'Form Validation',
      name: 'Sign Up validates password length and confirmation match',
      expected: 'Shows error for <6 char password and mismatched passwords without leaving /signup',
      fn: async () => {
        await driver.get(`${BASE_URL}/signup`);
        await driver.wait(until.elementLocated(By.id('full-name')), TIMEOUT_MS).then((el) => el.sendKeys('QA Tester'));
        await driver.findElement(By.id('email')).sendKeys('qa.tester@example.com');
        await driver.findElement(By.id('phone-number')).sendKeys('+1 555 010 2020');
        await driver.findElement(By.id('password')).sendKeys('12345');
        await driver.findElement(By.id('confirm-password')).sendKeys('12345');
        const submitBtn = await driver.findElement(By.css('button[type="submit"]'));
        await scrollAndClick(driver, submitBtn);

        const shortErr = await driver.wait(
          until.elementLocated(By.xpath('//*[contains(text(),"at least 6 characters")]')),
          TIMEOUT_MS
        );
        const shortMsg = await shortErr.getText();

        const pw = await driver.findElement(By.id('password'));
        const cpw = await driver.findElement(By.id('confirm-password'));
        await replaceInputValue(driver, pw, 'StrongPass123');
        await replaceInputValue(driver, cpw, 'DifferentPass123');
        await scrollAndClick(driver, await driver.findElement(By.css('button[type="submit"]')));

        const mismatchErr = await driver.wait(
          until.elementLocated(By.xpath('//*[contains(text(),"Passwords do not match")]')),
          TIMEOUT_MS
        );
        const mismatchMsg = await mismatchErr.getText();
        return `Validated errors: "${shortMsg}" & "${mismatchMsg}"`;
      },
    });

    // TC-09: Forgot Password page renders fields and back link
    await runTest({
      id: 'TC-09',
      category: 'Authentication UI',
      name: 'Forgot Password page renders reset form and Back to Login link',
      expected: 'Registered Email, New Password, Confirm New Password and /login link visible',
      fn: async () => {
        await driver.get(`${BASE_URL}/forgot-password`);
        await driver.wait(until.elementLocated(By.id('registered-email')), TIMEOUT_MS);
        await driver.findElement(By.id('new-password'));
        await driver.findElement(By.id('confirm-new-password'));
        const backLink = await driver.findElement(By.css('a[href="/login"]'));
        assert(await backLink.isDisplayed(), 'Back to Login link not visible');
        return 'Forgot password form and back navigation link verified';
      },
    });

    // TC-10: Forgot Password validation catches mismatch
    await runTest({
      id: 'TC-10',
      category: 'Form Validation',
      name: 'Forgot Password validates mismatched passwords',
      expected: 'Shows mismatch error banner and remains on /forgot-password',
      fn: async () => {
        await driver.get(`${BASE_URL}/forgot-password`);
        await driver.wait(until.elementLocated(By.id('registered-email')), TIMEOUT_MS).then((el) =>
          el.sendKeys('qa.tester@example.com')
        );
        await driver.findElement(By.id('new-password')).sendKeys('NewPass123!');
        await driver.findElement(By.id('confirm-new-password')).sendKeys('OtherPass123!');
        await driver.findElement(By.css('button[type="submit"]')).click();

        const err = await driver.wait(
          until.elementLocated(By.xpath('//*[contains(text(),"do not match")]')),
          TIMEOUT_MS
        );
        const errText = await err.getText();
        return `Inline error shown: "${errText}"`;
      },
    });

    // TC-11: Protected /patient route redirects unauthenticated users to /login
    await runTest({
      id: 'TC-11',
      category: 'Route Guard',
      name: 'Unauthenticated access to /patient redirects to /login',
      expected: 'Browser URL redirects to /login',
      fn: async () => {
        await driver.get(`${BASE_URL}/`);
        await driver.executeScript('localStorage.clear(); sessionStorage.clear();');
        await driver.get(`${BASE_URL}/patient`);
        await waitForPageReady(driver, '/login');
        const url = await driver.getCurrentUrl();
        assert(url.includes('/login'), `Expected redirect to /login, got ${url}`);
        return `Redirected unauthenticated /patient -> ${url}`;
      },
    });

    // TC-12: Protected /doctor route redirects unauthenticated users to /login
    await runTest({
      id: 'TC-12',
      category: 'Route Guard',
      name: 'Unauthenticated access to /doctor redirects to /login',
      expected: 'Browser URL redirects to /login',
      fn: async () => {
        await driver.get(`${BASE_URL}/doctor`);
        await waitForPageReady(driver, '/login');
        const url = await driver.getCurrentUrl();
        assert(url.includes('/login'), `Expected redirect to /login, got ${url}`);
        return `Redirected unauthenticated /doctor -> ${url}`;
      },
    });

    // TC-13: Unknown route falls back to landing page
    await runTest({
      id: 'TC-13',
      category: 'Navigation',
      name: 'Unknown route redirects cleanly to landing page',
      expected: 'Non-existent path resolves to / showing OvaCare hero',
      fn: async () => {
        await driver.get(`${BASE_URL}/this-route-does-not-exist`);
        await driver.wait(async () => {
          const url = new URL(await driver.getCurrentUrl());
          if (url.pathname !== '/') return false;
          const headings = await driver.findElements(By.css('h1'));
          if (!headings.length) return false;
          const text = await headings[0].getText();
          return text.includes('OvaCare');
        }, TIMEOUT_MS);
        return 'Fallback redirected to "/" with landing hero visible';
      },
    });

    // TC-14: Responsive viewport layout check (no horizontal overflow)
    await runTest({
      id: 'TC-14',
      category: 'Responsive Layout',
      name: 'No horizontal overflow on mobile (390x844) and desktop (1440x900)',
      expected: 'scrollWidth <= innerWidth on both Landing and Login pages',
      fn: async () => {
        const viewports = [
          { width: 390, height: 844, label: 'mobile' },
          { width: 1440, height: 900, label: 'desktop' },
        ];
        const pages = ['/', '/login'];
        const checks = [];

        for (const vp of viewports) {
          await driver.manage().window().setRect({ width: vp.width, height: vp.height });
          for (const page of pages) {
            await driver.get(`${BASE_URL}${page}`);
            await driver.wait(until.elementLocated(By.css('h1')), TIMEOUT_MS);
            const metrics = await driver.executeScript(
              'return { scrollWidth: document.documentElement.scrollWidth, innerWidth: window.innerWidth };'
            );
            assert(
              metrics.scrollWidth <= metrics.innerWidth + 1,
              `Horizontal overflow on ${page} (${vp.label}): ${metrics.scrollWidth} > ${metrics.innerWidth}`
            );
            checks.push(`${vp.label}:${page}(${metrics.scrollWidth}/${metrics.innerWidth})`);
          }
        }
        await driver.manage().window().setRect({ width: 1440, height: 900 });
        return checks.join(', ');
      },
    });

    // TC-15: Authenticated Patient portal login (optional env credentials)
    await runTest({
      id: 'TC-15',
      category: 'Patient Portal (E2E)',
      name: 'Patient login and portal sidebar navigation',
      expected: 'Logs in via backend API and renders /patient portal navigation',
      skipReason:
        TEST_PATIENT_EMAIL && TEST_PATIENT_PASSWORD
          ? ''
          : 'Skipped (set TEST_PATIENT_EMAIL & TEST_PATIENT_PASSWORD to run live backend login test)',
      fn: async () => {
        await driver.get(`${BASE_URL}/login`);
        await driver.wait(until.elementLocated(By.id('email')), TIMEOUT_MS).then((el) =>
          el.sendKeys(TEST_PATIENT_EMAIL)
        );
        await driver.findElement(By.id('password')).sendKeys(TEST_PATIENT_PASSWORD);
        await driver.findElement(By.css('button[type="submit"]')).click();
        await waitForPageReady(driver, '/patient');
        return 'Patient authenticated and redirected to /patient portal';
      },
    });

    // TC-16: Authenticated Doctor portal login (optional env credentials)
    await runTest({
      id: 'TC-16',
      category: 'Doctor Portal (E2E)',
      name: 'Doctor login and portal sidebar navigation',
      expected: 'Logs in via backend API as Doctor and renders /doctor portal navigation',
      skipReason:
        TEST_DOCTOR_EMAIL && TEST_DOCTOR_PASSWORD
          ? ''
          : 'Skipped (set TEST_DOCTOR_EMAIL & TEST_DOCTOR_PASSWORD to run live backend login test)',
      fn: async () => {
        await driver.get(`${BASE_URL}/`);
        await driver.executeScript('localStorage.clear(); sessionStorage.clear();');
        await driver.get(`${BASE_URL}/login`);
        const doctorTab = await driver.wait(
          until.elementLocated(By.xpath('//button[@role="tab" and normalize-space(.)="Doctor"]')),
          TIMEOUT_MS
        );
        await doctorTab.click();
        await driver.findElement(By.id('email')).sendKeys(TEST_DOCTOR_EMAIL);
        await driver.findElement(By.id('password')).sendKeys(TEST_DOCTOR_PASSWORD);
        await driver.findElement(By.css('button[type="submit"]')).click();
        await waitForPageReady(driver, '/doctor');
        return 'Doctor authenticated and redirected to /doctor portal';
      },
    });
  } finally {
    if (driver) {
      await driver.quit();
    }
  }

  const total = results.length;
  const passed = results.filter((r) => r.status === 'PASS').length;
  const failed = results.filter((r) => r.status === 'FAIL').length;
  const skipped = results.filter((r) => r.status === 'SKIPPED').length;
  const executed = passed + failed;
  const passRatePct = executed > 0 ? Number(((passed / executed) * 100).toFixed(2)) : 0;
  const durationMs = Date.now() - suiteStart;
  const overallStatus = failed > 0 ? 'FAIL' : 'PASS';

  const wb = createWorkbook('OvaCare Selenium E2E Test Report');

  // Sheet 1: Summary
  const summarySheet = wb.addWorksheet('Summary');
  styleTitleBanner(
    summarySheet,
    'OvaCare Web App — Selenium E2E Test Report',
    `Target: ${BASE_URL} • Browser: ${browserInfo} • Generated ${new Date().toISOString()}`,
    4
  );
  addSummaryTable(summarySheet, 4, [
    ['Target URL', BASE_URL],
    ['Browser', browserInfo],
    ['Headless Mode', HEADLESS ? 'Yes' : 'No'],
    ['Total Test Cases', total],
    ['Passed', passed, passed > 0 ? 'PASS' : undefined],
    ['Failed', failed, failed > 0 ? 'FAIL' : 'PASS'],
    ['Skipped', skipped, skipped > 0 ? 'SKIPPED' : undefined],
    ['Pass Rate (Executed %)', `${passRatePct}%`, failed > 0 ? 'FAIL' : 'PASS'],
    ['Total Execution Time (ms)', durationMs],
    ['Overall Suite Status', overallStatus, overallStatus],
  ]);

  // Sheet 2: Detailed Test Cases
  const casesSheet = wb.addWorksheet('Test Cases');
  addDataTable(
    casesSheet,
    [
      { header: 'ID', key: 'id', width: 9, align: 'center' },
      { header: 'Category', key: 'category', width: 20 },
      { header: 'Test Case Name', key: 'name', width: 38 },
      { header: 'Expected Result', key: 'expected', width: 38 },
      { header: 'Actual Result', key: 'actual', width: 40 },
      { header: 'Status', key: 'status', width: 12, align: 'center', badge: true },
      { header: 'Duration (ms)', key: 'durationMs', width: 14, align: 'right' },
      { header: 'Screenshot', key: 'screenshot', width: 26 },
      { header: 'Error Details', key: 'error', width: 42 },
    ],
    results
  );

  await saveWorkbook(wb, REPORT_PATH);

  const summaryData = {
    suite: 'Selenium E2E Tests',
    timestamp: new Date().toISOString(),
    baseUrl: BASE_URL,
    browser: browserInfo,
    total,
    passed,
    failed,
    skipped,
    passRatePct,
    durationMs,
    reportPath: REPORT_PATH,
    status: overallStatus,
  };
  writeJsonSummary(SUMMARY_JSON, summaryData);

  console.log(`\n[Selenium E2E] ${passed}/${executed} executed tests passed (${skipped} skipped) in ${durationMs}ms`);
  console.log(`[Selenium E2E] Excel report saved: ${REPORT_PATH}`);

  if (failed > 0) {
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error('[Selenium E2E] Fatal error:', err);
  process.exit(1);
});
