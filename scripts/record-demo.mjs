import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const docsDir = path.join(root, 'docs');
const framesDir = path.join(docsDir, 'frames');
const videoDir = path.join(docsDir, 'video-tmp');

fs.mkdirSync(framesDir, { recursive: true });
fs.mkdirSync(videoDir, { recursive: true });

const baseUrl = process.env.DEMO_URL ?? 'http://localhost:8081';

async function clickByText(page, text) {
  const locator = page.getByText(text, { exact: true }).first();
  await locator.waitFor({ timeout: 20000 });
  await locator.click();
}

async function snapshot(page, name) {
  const file = path.join(framesDir, `${name}.png`);
  await page.screenshot({ path: file, fullPage: true });
  return file;
}

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({
  viewport: { width: 390, height: 844 },
  recordVideo: {
    dir: videoDir,
    size: { width: 390, height: 844 },
  },
});
const page = await context.newPage();

try {
  await page.goto(baseUrl, { waitUntil: 'networkidle', timeout: 120000 });
  await page.waitForTimeout(2500);
  await snapshot(page, '01-today-empty');

  await clickByText(page, 'Log a visit');
  await page.waitForTimeout(800);
  await snapshot(page, '02-log-form');

  await page.getByPlaceholder('e.g. Gupta Kirana').fill('Gupta Kirana');
  await clickByText(page, 'Needs follow-up');
  await page
    .getByPlaceholder('Optional details from the visit')
    .fill('Owner asked for Monday delivery. Weak signal outside the shop.');
  await snapshot(page, '03-form-filled');

  await clickByText(page, 'Save visit');
  await page.waitForTimeout(1500);
  await snapshot(page, '04-visit-saved');

  // Force offline and add another visit to show pending/failed states.
  const offlineSwitch = page.getByRole('switch').first();
  await offlineSwitch.click();
  await page.waitForTimeout(500);

  await clickByText(page, 'Log a visit');
  await page.getByPlaceholder('e.g. Gupta Kirana').fill('Sharma Provisions');
  await clickByText(page, 'Shop closed');
  await page
    .getByPlaceholder('Optional details from the visit')
    .fill('Shutters down. Will retry tomorrow morning.');
  await clickByText(page, 'Save visit');
  await page.waitForTimeout(1200);
  await snapshot(page, '05-offline-pending');

  await offlineSwitch.click();
  await page.waitForTimeout(500);
  await clickByText(page, 'Retry sync now');
  await page.waitForTimeout(2500);
  await snapshot(page, '06-after-retry');
} finally {
  await context.close();
  await browser.close();
}

const videos = fs.readdirSync(videoDir).filter((f) => f.endsWith('.webm'));
if (!videos.length) {
  throw new Error('No demo video was recorded');
}

const dest = path.join(docsDir, 'demo.webm');
fs.copyFileSync(path.join(videoDir, videos[0]), dest);
fs.rmSync(videoDir, { recursive: true, force: true });
console.log(`Wrote ${dest}`);
console.log(`Frames in ${framesDir}`);
