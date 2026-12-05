const puppeteer = require('puppeteer');
const path = require('path');

const SCREENSHOT_DIR = '/screenshots';

async function loginAndScreenshot(username, prefix) {
  console.log(`Logging in as: ${username}`);
  const browser = await puppeteer.launch({
    executablePath: '/ms-playwright/chromium-1155/chrome-linux/chrome',
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage']
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 900 });
  
  // Login page
  await page.goto('http://web:80', { waitUntil: 'networkidle2', timeout: 30000 });
  await new Promise(r => setTimeout(r, 800));
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, `${prefix}-login.png`), fullPage: false });
  console.log(`Saved: ${prefix}-login.png`);
  
  // Enter username and login
  await page.type('input[id="username"]', username);
  await page.click('button[type="submit"]');
  await new Promise(r => setTimeout(r, 1500));
  
  // Dashboard
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, `${prefix}-dashboard.png`), fullPage: false });
  console.log(`Saved: ${prefix}-dashboard.png`);
  
  // Transactions tab
  const tabs = await page.$$('nav button');
  for (const tab of tabs) {
    const text = await page.evaluate(el => el.textContent, tab);
    if (text.includes('История')) {
      await tab.click();
      break;
    }
  }
  await new Promise(r => setTimeout(r, 1000));
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, `${prefix}-transactions.png`), fullPage: false });
  console.log(`Saved: ${prefix}-transactions.png`);
  
  // Deposit tab
  for (const tab of tabs) {
    const text = await page.evaluate(el => el.textContent, tab);
    if (text.includes('Депозит')) {
      await tab.click();
      break;
    }
  }
  await new Promise(r => setTimeout(r, 1000));
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, `${prefix}-deposit.png`), fullPage: false });
  console.log(`Saved: ${prefix}-deposit.png`);
  
  await browser.close();
}

(async () => {
  await loginAndScreenshot('Alice', 'alice');
  await loginAndScreenshot('Bob', 'bob');
  await loginAndScreenshot('Charlie', 'charlie');
  console.log('All done!');
})();
