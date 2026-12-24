import { Builder, By, until } from 'selenium-webdriver';
import chrome from 'selenium-webdriver/chrome.js';
import path from 'node:path';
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
const BASE_URL = (process.env.E2E_BASE_URL || 'http://127.0.0.1:5173').replace(/\/$/, '');
const HEADLESS = process.env.HEADLESS !== 'false';
const TIMEOUT_MS = Number(process.env.E2E_TIMEOUT_MS || 15000);

const ADMIN_EMAIL = process.env.E2E_ADMIN_EMAIL || '';
const ADMIN_PASSWORD = process.env.E2E_ADMIN_PASSWORD || '';

const results = [];

async function runCase(id, suite, name, fn) {
  const started = Date.now();
  try {
    const detail = await fn();
    results.push({
      id,
      suite,
      name,
      status: 'PASS',
      durationMs: Date.now() - started,
      details: detail || 'Assertion passed',
      error: '',
    });
    console.log(`[PASS] ${id} - ${name} (${Date.now() - started}ms)`);
  } catch (err) {
    if (err && err.code === 'SKIP_TEST') {
      results.push({
        id,
        suite,
        name,
        status: 'SKIP',
        durationMs: Date.now() - started,
        details: err.message,
        error: '',
      });
      console.log(`[SKIP] ${id} - ${name}: ${err.message}`);
      return;
    }
    const msg = err instanceof Error ? err.message : String(err);
    results.push({
      id,
      suite,
      name,
      status: 'FAIL',
      durationMs: Date.now() - started,
      details: 'Test assertion failed',
      error: msg.slice(0, 500),
    });
    console.error(`[FAIL] ${id} - ${name}: ${msg}`);
  }
}

function skip(reason) {
  const e = new Error(reason);
  e.code = 'SKIP_TEST';
  return e;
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
    '--window-size=1440,900'
  );
  if (process.env.CHROME_PATH) {
    options.setChromeBinaryPath(process.env.CHROME_PATH);
  }
  return new Builder().forBrowser('chrome').setChromeOptions(options).build();
}

async function clearStorage(driver) {
  await driver.get(`${BASE_URL}/`);
  await driver.executeScript('window.localStorage.clear(); window.sessionStorage.clear();');
}

async function waitForPageText(driver, needle) {
  await driver.wait(async () => {
    const text = await driver.findElement(By.tagName('body')).getText();
    return text.toLowerCase().includes(needle.toLowerCase());
  }, TIMEOUT_MS, `Timed out waiting for text "${needle}"`);
}

async function main() {
  const startedAt = new Date().toISOString();
  let driver;

  try {
    driver = await createDriver();
    await driver.manage().setTimeouts({ implicit: 0, pageLoad: 30000, script: 15000 });

    // TC01 - Landing page renders
    await runCase('TC01', 'Public', 'Landing page renders hero & CTA', async () => {
      await clearStorage(driver);
      await waitForPageText(driver, 'Manage teams, projects, and daily work');
      const title = await driver.getTitle();
      if (!title.toLowerCase().includes('workhive')) {
        throw new Error(`Unexpected title: "${title}"`);
      }
      const cta = await driver.findElement(By.xpath("//button[contains(., 'Get Started')]"));
      if (!(await cta.isDisplayed())) throw new Error('Get Started button is not visible');
      return `Title="${title}", Get Started CTA visible`;
    });

    // TC02 - Navigate to /login from Landing CTA
    await runCase('TC02', 'Public', 'Get Started navigates to /login', async () => {
      const cta = await driver.findElement(By.xpath("//button[contains(., 'Get Started')]"));
      await cta.click();
      await driver.wait(until.urlContains('/login'), TIMEOUT_MS);
      await waitForPageText(driver, 'Welcome to WorkHive');
      return `Navigated to ${await driver.getCurrentUrl()}`;
    });

    // TC03 - Login form elements visible
    await runCase('TC03', 'Auth', 'Login form displays Role, Email, Password, Sign in', async () => {
      const select = await driver.findElement(By.css('select'));
      const email = await driver.findElement(By.css('input[type="email"]'));
      const password = await driver.findElement(By.css('input[type="password"]'));
      const submit = await driver.findElement(By.css('button[type="submit"]'));
      if (!(await select.isDisplayed()) || !(await email.isDisplayed()) || !(await password.isDisplayed()) || !(await submit.isDisplayed())) {
        throw new Error('One or more login form controls are hidden');
      }
      return 'All login controls visible';
    });

    // TC04 - Empty form client validation
    await runCase('TC04', 'Auth', 'Empty login submit shows validation errors', async () => {
      const submit = await driver.findElement(By.css('button[type="submit"]'));
      await submit.click();
      await waitForPageText(driver, 'Please select your role to continue');
      await waitForPageText(driver, 'Email address is required');
      await waitForPageText(driver, 'Password is required');
      return 'Role, email, and password validation messages displayed';
    });

    // TC05 - Invalid email format validation
    await runCase('TC05', 'Auth', 'Invalid email format blocked by validation', async () => {
      const email = await driver.findElement(By.css('input[type="email"]'));
      await email.clear();
      await email.sendKeys('not-an-email');
      await driver.findElement(By.css('button[type="submit"]')).click();
      await waitForPageText(driver, 'Enter a valid email address');
      return 'Invalid email validation error displayed';
    });

    // TC06 - Password toggle
    await runCase('TC06', 'Auth', 'Password visibility toggle switches input type', async () => {
      const toggleBtn = await driver.findElement(By.css('button[aria-label="Show password"]'));
      await toggleBtn.click();
      const visibleInput = await driver.findElement(By.css('input[autocomplete="current-password"]'));
      const typeAfterShow = await visibleInput.getAttribute('type');
      if (typeAfterShow !== 'text') throw new Error(`Expected type="text", got "${typeAfterShow}"`);
      await driver.findElement(By.css('button[aria-label="Hide password"]')).click();
      const typeAfterHide = await visibleInput.getAttribute('type');
      if (typeAfterHide !== 'password') throw new Error(`Expected type="password", got "${typeAfterHide}"`);
      return 'Toggled password -> text -> password cleanly';
    });

    // TC07 - Protected route /admin redirect
    await runCase('TC07', 'Routing', 'Unauthenticated /admin redirects to /login', async () => {
      await clearStorage(driver);
      await driver.get(`${BASE_URL}/admin`);
      await driver.wait(until.urlContains('/login'), TIMEOUT_MS);
      return `Redirected to ${await driver.getCurrentUrl()}`;
    });

    // TC08 - Protected route /employee redirect
    await runCase('TC08', 'Routing', 'Unauthenticated /employee redirects to /login', async () => {
      await driver.get(`${BASE_URL}/employee`);
      await driver.wait(until.urlContains('/login'), TIMEOUT_MS);
      return `Redirected to ${await driver.getCurrentUrl()}`;
    });

    // TC09 - Invalid credentials server rejection
    await runCase('TC09', 'Auth', 'Invalid login credentials display error alert', async () => {
      await driver.get(`${BASE_URL}/login`);
      await waitForPageText(driver, 'Welcome to WorkHive');
      const select = await driver.findElement(By.css('select'));
      await select.findElement(By.css('option[value="Admin"]')).click();
      await driver.findElement(By.css('input[type="email"]')).sendKeys('invalid-user@example.com');
      await driver.findElement(By.css('input[autocomplete="current-password"]')).sendKeys('wrong-test-value');
      await driver.findElement(By.css('button[type="submit"]')).click();
      const alert = await driver.wait(until.elementLocated(By.css('[role="alert"]')), TIMEOUT_MS);
      const alertText = await alert.getText();
      if (!alertText.trim()) throw new Error('Error alert rendered empty text');
      return `Alert displayed: "${alertText.trim()}"`;
    });

    // TC10 - Authenticated Admin login (requires env vars)
    await runCase('TC10', 'Admin', 'Admin login opens /admin dashboard', async () => {
      if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
        throw skip('Set E2E_ADMIN_EMAIL and E2E_ADMIN_PASSWORD to run authenticated Admin tests');
      }
      await clearStorage(driver);
      await driver.get(`${BASE_URL}/login`);
      await waitForPageText(driver, 'Welcome to WorkHive');
      const select = await driver.findElement(By.css('select'));
      await select.findElement(By.css('option[value="Admin"]')).click();
      await driver.findElement(By.css('input[type="email"]')).sendKeys(ADMIN_EMAIL);
      await driver.findElement(By.css('input[autocomplete="current-password"]')).sendKeys(ADMIN_PASSWORD);
      await driver.findElement(By.css('button[type="submit"]')).click();
      await driver.wait(until.urlContains('/admin'), TIMEOUT_MS);
      await waitForPageText(driver, 'Workspace Role');
      return `Authenticated Admin landed on ${await driver.getCurrentUrl()}`;
    });

    // TC11 - Admin navigation to Create Account & Profile
    await runCase('TC11', 'Admin', 'Admin navigates to Create Account and Profile', async () => {
      if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
        throw skip('Requires authenticated Admin session');
      }
      const createLink = await driver.findElement(By.css('nav a[href="/admin/create-account"]'));
      await createLink.click();
      await driver.wait(until.urlContains('/admin/create-account'), TIMEOUT_MS);
      const profileLink = await driver.findElement(By.css('nav a[href="/admin/profile"]'));
      await profileLink.click();
      await driver.wait(until.urlContains('/admin/profile'), TIMEOUT_MS);
      return 'Visited /admin/create-account and /admin/profile';
    });

    // TC12 - Admin sign out
    await runCase('TC12', 'Admin', 'Admin sign out clears session and returns to /login', async () => {
      if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
        throw skip('Requires authenticated Admin session');
      }
      const signOutBtn = await driver.findElement(By.xpath("//button[contains(., 'Sign out')]"));
      await signOutBtn.click();
      await driver.wait(until.urlContains('/login'), TIMEOUT_MS);
      return `Signed out to ${await driver.getCurrentUrl()}`;
    });

    // TC13-TC15 - Responsive viewport checks
    const viewports = [
      { id: 'TC13', label: 'Mobile', width: 390, height: 844 },
      { id: 'TC14', label: 'Tablet', width: 768, height: 1024 },
      { id: 'TC15', label: 'Desktop', width: 1440, height: 900 },
    ];
    for (const vp of viewports) {
      await runCase(vp.id, 'Responsive', `${vp.label} (${vp.width}x${vp.height}) has no horizontal overflow`, async () => {
        await driver.manage().window().setRect({ width: vp.width, height: vp.height });
        const checked = [];
        for (const route of ['/', '/login']) {
          await driver.get(`${BASE_URL}${route}`);
          await waitForPageText(driver, route === '/' ? 'WorkHive' : 'Welcome to WorkHive');
          const overflow = await driver.executeScript(
            'return document.documentElement.scrollWidth - document.documentElement.clientWidth;'
          );
          if (overflow > 2) {
            throw new Error(`Horizontal overflow of ${overflow}px on ${route}`);
          }
          checked.push(`${route} (overflow=${overflow}px)`);
        }
        return checked.join(', ');
      });
    }
  } finally {
    if (driver) {
      await driver.quit();
    }
  }

  const finishedAt = new Date().toISOString();
  const passed = results.filter((r) => r.status === 'PASS').length;
  const failed = results.filter((r) => r.status === 'FAIL').length;
  const skipped = results.filter((r) => r.status === 'SKIP').length;
  const totalDurationMs = results.reduce((sum, r) => sum + r.durationMs, 0);

  const snapshot = {
    meta: {
      baseUrl: BASE_URL,
      headless: HEADLESS,
      startedAt,
      finishedAt,
      total: results.length,
      passed,
      failed,
      skipped,
      passRate: results.length > 0 ? `${(((passed) / Math.max(passed + failed, 1)) * 100).toFixed(1)}%` : '0%',
      totalDurationMs,
    },
    results,
  };

  writeJsonSnapshot(path.join(REPORTS_DIR, 'selenium-results.json'), snapshot);

  const wb = createStyledWorkbook('WorkHive Selenium E2E');
  const summarySheet = wb.addWorksheet('Summary');
  styleTitleBanner(
    summarySheet,
    'WorkHive — Selenium E2E Test Report',
    `Target: ${BASE_URL} | Mode: ${HEADLESS ? 'Headless Chrome' : 'Headed Chrome'} | Generated: ${finishedAt}`,
    2
  );
  addSummaryTable(summarySheet, 4, [
    ['Base URL', BASE_URL],
    ['Browser Mode', HEADLESS ? 'Headless Chrome' : 'Headed Chrome'],
    ['Total Test Cases', results.length],
    ['Passed', passed],
    ['Failed', failed],
    ['Skipped', skipped],
    ['Pass Rate (executed)', snapshot.meta.passRate],
    ['Total Execution Time (ms)', totalDurationMs],
    ['Started At', startedAt],
    ['Finished At', finishedAt],
  ]);

  const detailSheet = wb.addWorksheet('Test Results');
  styleTitleBanner(detailSheet, 'Detailed Selenium Test Cases', 'Automated end-to-end UI & responsive verification', 7);
  addDataTable(
    detailSheet,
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
    results,
    statusBadge
  );

  const reportPath = path.join(REPORTS_DIR, 'selenium-e2e-report.xlsx');
  await wb.xlsx.writeFile(reportPath);
  console.log(`\nSelenium Excel report written to: ${reportPath}`);
  console.log(`Summary: ${passed} passed, ${failed} failed, ${skipped} skipped.`);

  if (failed > 0) {
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error('Fatal Selenium runner error:', err);
  process.exit(1);
});
