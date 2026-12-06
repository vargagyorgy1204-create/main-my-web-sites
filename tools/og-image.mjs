// Renders tools/og-image.html to assets/img/brand/og-varbro.jpg (1200x630, < 200 KB): `node tools/og-image.mjs`
// `--shots` first re-captures the three portfolio heroes (live demos, 1440x900, reduced motion) into tools/og-shots/.
// Needs Playwright with Chromium; PW_MODULE=/path/to/playwright if it is not resolvable.
// After a new render: bump ?v= of og-varbro.jpg in all html files (Facebook / Messenger cache the image by URL).
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PW_MODULE || 'playwright');
const at = (p) => fileURLToPath(new URL(p, import.meta.url));
const OUT = at('../assets/img/brand/og-varbro.jpg');
const SHOTS = ['fitass', 'othonkft', 'kitakaritunk'];

const browser = await chromium.launch();
if (process.argv.includes('--shots')) {
    fs.mkdirSync(at('./og-shots'), { recursive: true });
    for (const name of SHOTS) {
        const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce', locale: 'hu-HU' });
        const p = await ctx.newPage();
        await p.goto(`https://vargagyorgy1204-create.github.io/${name}/`, { waitUntil: 'load' });
        await p.evaluate(() => document.fonts.ready);
        await p.waitForTimeout(6000);
        if (name === 'kitakaritunk') {            // the demo's placeholder promo bar: closed with its own button
            await p.getByRole('button', { name: /bezár/i }).first().click();
            await p.waitForTimeout(1000);
        }
        await p.screenshot({ path: at(`./og-shots/${name}.jpg`), type: 'jpeg', quality: 86 });
        await ctx.close();
    }
}
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.goto(pathToFileURL(at('./og-image.html')).href, { waitUntil: 'load' });
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: OUT, type: 'jpeg', quality: 88 });
await browser.close();
console.log(`${OUT}: ${(fs.statSync(OUT).size / 1024).toFixed(1)} KB`);
