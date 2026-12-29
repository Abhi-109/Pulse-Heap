// Capture the dark theme in normal and full-screen mode.
// Set PLAYWRIGHT_MODULE and CHROME_PATH, pass a prefix (e.g. "before").
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
(async () => {
  const prefix = process.argv[2] || "after";
  const browser = await chromium.launch({
    headless: true,
    executablePath: process.env.CHROME_PATH,
  });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 990 } });
    await page.goto(pathToFileURL(path.resolve("index.html")).href);
    await page.waitForTimeout(600);
    await page.locator('[data-action="theme"]').click();
    await page.waitForTimeout(600);
    await page.screenshot({ path: "docs/lab-dark-" + prefix + ".png" });
    await page.locator('[data-action="full"]').click();
    await page.waitForTimeout(700);
    await page.screenshot({ path: "docs/lab-fullscreen-dark-" + prefix + ".png" });
  } finally {
    await browser.close();
  }
})();
