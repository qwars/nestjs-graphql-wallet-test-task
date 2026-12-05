const puppeteer = require('puppeteer');
const fs = require('fs');
const path = require('path');

const SCREENSHOT_DIR = '/screenshots';

async function screenshot(url, filename) {
  console.log(`Screenshotting: ${url}`);
  const browser = await puppeteer.launch({
    executablePath: '/ms-playwright/chromium-1155/chrome-linux/chrome',
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage']
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 800 });
  await page.goto(url, { waitUntil: 'networkidle2', timeout: 30000 });
  await new Promise(r => setTimeout(r, 1500));
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, filename), fullPage: false });
  console.log(`Saved: ${filename}`);
  await browser.close();
}

(async () => {
  await screenshot('http://app:3000/api/docs', 'swagger.png');
  await screenshot('http://web:80', 'web-ui.png');
  console.log('Done!');
})();
