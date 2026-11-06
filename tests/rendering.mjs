import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';

const base = process.env.SITE_URL || 'http://127.0.0.1:4000';
const browser = await chromium.launch();
const errors = [];
const testedArticles = new Set();
await fs.mkdir('output/rendering', { recursive: true });
try {
  for (const [device, width] of [['desktop', 1440], ['mobile', 390]]) {
    for (const mode of ['light', 'dark']) {
      const context = await browser.newContext({ viewport: { width, height: 900 }, colorScheme: mode, permissions: ['clipboard-read', 'clipboard-write'] });
      const page = await context.newPage();
      page.on('pageerror', error => errors.push(error.message));
      for (const lang of ['zh', 'en']) {
        await page.goto(`${base}/${lang}/`);
        const photo = page.locator('img.portrait');
        await photo.waitFor();
        assert.equal(await photo.evaluate(img => img.closest('.shimmer, .popup') === null), true);
        assert.equal(await photo.evaluate(img => getComputedStyle(img).animationName), 'none');
        await photo.screenshot({ path: `output/rendering/${device}-${mode}-${lang}-photo.png` });
        const articles = await page.request.get(`${base}/${lang}/search.json`).then(response => response.json());
        for (const article of articles) {
          testedArticles.add(article.url);
          await page.goto(base + article.url);
          await page.locator('img').evaluateAll(images => images.forEach(img => img.loading = 'eager'));
          await page.waitForFunction(() => [...document.images].every(img => img.complete && img.naturalWidth > 0));
          await page.waitForFunction(() => !document.querySelector('.prose .shimmer'));
          assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `Page overflow: ${article.url}`);
          const blocks = page.locator('.prose div.highlighter-rouge');
          const whitespace = await blocks.locator('.rouge-code pre').evaluateAll(elements => elements.every(el => getComputedStyle(el).whiteSpace === 'pre'));
          assert(whitespace, `Code whitespace collapsed: ${article.url}`);
          const block = blocks.first();
          if (await blocks.count() > 0) {
            const expected = await block.locator('.rouge-code pre').textContent();
            await block.locator('button[aria-label="copy"]').click();
            await page.waitForFunction(expected => navigator.clipboard.readText().then(text => text.trimEnd() === expected.trimEnd()), expected);
          }
          if (article.url.includes('qwen-cfff')) {
            await block.screenshot({ path: `output/rendering/${device}-${mode}-${lang}-code.png` });
            const python = page.locator('.language-python').last();
            assert((await python.locator('.rouge-code pre').textContent()).includes('    '));
            await python.screenshot({ path: `output/rendering/${device}-${mode}-${lang}-python.png` });
            const popup = page.locator('.prose a.popup').first();
            await popup.click();
            await page.locator('.glightbox-container').waitFor({ state: 'visible' });
            await page.locator('.gclose').click();
            await page.locator('.glightbox-container').waitFor({ state: 'hidden' });
            if (device === 'desktop') {
              await page.locator('#toc a').first().click();
              assert(new URL(page.url()).hash.length > 1);
            }
          }
        }
      }
      await context.close();
    }
  }
  assert.deepEqual(errors, []);
  console.log(`PASS: ${testedArticles.size} articles across desktop/mobile and light/dark; code layout, exact clipboard text, indentation, image loading/lightbox, TOC, static portrait, no overflow.`);
} finally { await browser.close(); }
