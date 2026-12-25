import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';

const base = process.env.SITE_URL || 'http://127.0.0.1:4000';
const browser = await chromium.launch({ headless: true });
await fs.mkdir('output/chirpy', { recursive: true });
const errors = [];
try {
  for (const [device, viewport] of Object.entries({ desktop: { width: 1440, height: 1000 }, mobile: { width: 390, height: 844 }, compact: { width: 320, height: 740 } })) {
    const page = await browser.newPage({ viewport, colorScheme: 'light' });
    page.on('pageerror', error => errors.push(`${device}: ${error.message}`));
    page.on('response', response => { if (response.url().startsWith(base) && response.status() >= 400) errors.push(`${response.status()} ${response.url()}`); });
    for (const lang of ['en', 'zh']) {
      for (const path of [`/${lang}/`, `/${lang}/blog/`, `/${lang}/posts/qwen-cfff-finetuning/`, `/${lang}/categories/`, `/${lang}/tags/`, `/${lang}/archives/`]) {
        await page.goto(base + path);
        await page.evaluate(() => document.fonts.ready);
        await page.locator('img').evaluateAll(images => images.forEach(image => image.loading = 'eager'));
        await page.waitForFunction(() => [...document.images].every(image => image.complete && image.naturalWidth > 0));
        assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `Overflow: ${device} ${path}`);
        if (path === `/${lang}/`) {
          assert.equal(await page.locator('#sidebar').count(), 0);
          assert(await page.locator('header nav #academic-mode').count());
          assert(await page.locator('link[rel="icon"]').getAttribute('href'));
          const figure = page.locator('.paper-figure').first();
          await figure.click();
          const viewer = page.locator('#figure-viewer');
          assert(await viewer.isVisible());
          assert.equal(await viewer.locator('img').getAttribute('src'), await figure.evaluate(link => link.href));
          await page.keyboard.press('Escape');
          assert(await viewer.isHidden());
          await page.evaluate(() => window.scrollTo(0, 0));
        } else {
        assert(await page.locator('#sidebar').count(), 'Missing Chirpy sidebar');
        assert(await page.locator('link[href*="jekyll-theme-chirpy.css"]').count(), 'Missing Chirpy styles');
        assert.equal(await page.locator('link[rel="icon"]').getAttribute('href'), await page.locator('#avatar img').getAttribute('src'), 'Tab icon differs from avatar');
        }
        await page.screenshot({ path: `output/chirpy/${device}-${path.split('/').filter(Boolean).join('-')}.png`, fullPage: true });
      }
      await page.goto(`${base}/${lang}/blog/`);
      const articleResponse = await page.request.get(`${base}/${lang}/search.json`);
      assert(articleResponse.ok(), 'Cannot load article index');
      const articles = await articleResponse.json();
      const listed = await page.locator('#post-list a.post-preview').evaluateAll(links => links.map(link => link.getAttribute('href')));
      assert.deepEqual(listed.sort(), articles.map(article => article.url).sort(), 'Blog list differs from article index');
      if (device !== 'desktop') await page.locator('#search-trigger').click();
      await page.locator('#search-input').fill('tiktoken');
      await page.locator('#search-results h2 a').first().waitFor();
      const matches = await page.locator('#search-results h2 a').evaluateAll(links => links.map(a => a.getAttribute('href')));
      assert(matches.length > 0 && matches.every(url => url.startsWith(`/${lang}/posts/`)), 'Search crossed languages');
      await page.goto(`${base}/${lang}/posts/qwen-cfff-finetuning/`);
      if (device === 'desktop') {
        await page.waitForFunction(() => document.querySelectorAll('#toc a').length > 3);
      }
      await page.locator('a.language').click();
      assert(page.url().includes(`/${lang === 'en' ? 'zh' : 'en'}/posts/qwen-cfff-finetuning/`));
    }
    await page.goto(base + '/zh/blog/');
    if (device !== 'desktop') {
      await page.locator('#sidebar-trigger').click();
      await page.waitForFunction(() => document.body.hasAttribute('sidebar-display'));
    }
    await page.locator('#mode-toggle').click();
    await page.waitForFunction(() => document.documentElement.dataset.mode === 'dark');
    await page.waitForFunction(() => getComputedStyle(document.querySelector('.post-preview')).backgroundColor === 'rgb(30, 30, 30)');
    if (device !== 'desktop') await page.locator('#mask').click({ position: { x: viewport.width - 10, y: 100 } });
    await page.waitForFunction(() => !document.body.hasAttribute('sidebar-display') && Math.abs(document.querySelector('#main-wrapper').getBoundingClientRect().left) < innerWidth);
    if (device !== 'desktop') await page.waitForFunction(() => Math.abs(document.querySelector('#main-wrapper').getBoundingClientRect().left) < 1);
    await page.screenshot({ path: `output/chirpy/${device}-dark-blog.png`, fullPage: true });
    await page.goto(base + '/zh/');
    assert.equal(await page.locator('html').getAttribute('data-mode'), 'dark');
    await page.screenshot({ path: `output/chirpy/${device}-dark-home.png`, fullPage: true });
    await page.goto(base + '/posts/dify部署/');
    await page.waitForURL('**/zh/posts/deploying-dify/');
    await page.goto(base + '/categories/llm/');
    await page.waitForURL('**/zh/categories/#llm');
    await page.goto(base + '/');
    await page.waitForURL('**/en/');
    await page.close();
  }
  assert.deepEqual(errors, []);
  console.log('PASS: Chirpy desktop/mobile layouts, local assets, search language isolation, TOC, language switching, sidebar, dark mode, redirects.');
} finally { await browser.close(); }
