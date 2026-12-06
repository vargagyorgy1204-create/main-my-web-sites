// Renders tools/og-image.html to assets/img/brand/og-varbro.jpg (1200x630, < 150 KB): `node tools/og-image.mjs`
// Needs Playwright with Chromium; PW_MODULE=/path/to/playwright if it is not resolvable.
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PW_MODULE || 'playwright');
const at = (p) => fileURLToPath(new URL(p, import.meta.url));
const OUT = at('../assets/img/brand/og-varbro.jpg');

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.goto(pathToFileURL(at('./og-image.html')).href, { waitUntil: 'load' });
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: OUT, type: 'jpeg', quality: 90 });
await browser.close();
console.log(`${OUT}: ${(fs.statSync(OUT).size / 1024).toFixed(1)} KB`);
