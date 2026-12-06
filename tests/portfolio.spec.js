import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { createServer } from 'node:http';
import { resolve, extname } from 'node:path';

const gmail = 'https://mail.google.com/mail/?view=cm&fs=1&to=pandeysatvik337@gmail.com&su=Internship%20Opportunity';
const sha = buffer => createHash('sha256').update(buffer).digest('hex');

test('profile, internal links and case studies are complete', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/');
  await expect(page.locator('h1')).toContainText('Satvik');
  await expect(page.locator('#scene-status')).toContainText(/INTERACTIVE|STATIC/);
  const anchors = await page.locator('a[href^="#"]').evaluateAll(links => links.map(link => link.getAttribute('href')));
  for (const hash of new Set(anchors)) await expect(page.locator(hash).first()).toHaveCount(1);
  for (const id of ['sentinel', 'medsage', 'nova']) {
    const details = page.locator(`#${id}-case`);
    await details.locator('summary').click();
    await expect(details).toHaveAttribute('open', '');
    await expect(details.locator('h4')).toHaveCount(6);
    await expect(details.getByText('Known', { exact: false }).first()).toBeVisible();
  }
  await expect(page.locator('.evidence-strip')).toContainText('91.56');
  await expect(page.locator('.evidence-note')).toContainText('Not live portfolio statistics');
  await expect(page.locator('.team-result')).toContainText('16th of 124 teams');
  expect(errors).toEqual([]);
});

test('Gmail opens the exact compose URL and contact targets remain accurate', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#gmail-contact')).toHaveAttribute('href', gmail);
  await expect(page.locator('#gmail-contact')).toHaveAttribute('target', '_blank');
  // Intercept at the browser boundary; never send an email or depend on Gmail login.
  await page.context().route('https://mail.google.com/**', route => route.fulfill({ status: 200, body: 'Compose URL accepted by browser test' }));
  const popupPromise = page.waitForEvent('popup');
  await page.locator('#gmail-contact').click();
  const popup = await popupPromise;
  await popup.waitForLoadState();
  expect(popup.url()).toBe(gmail);
  await popup.close();
  await expect(page.locator('.phone-link')).toHaveAttribute('href', 'tel:+917348600994');
  await expect(page.getByRole('link', { name: 'Use email app', exact: true })).toHaveAttribute('href', 'mailto:pandeysatvik337@gmail.com?subject=Internship%20Opportunity');
  for (const name of ['GitHub', 'LinkedIn']) await expect(page.locator('.social-links').getByRole('link', { name, exact: true })).toHaveAttribute('target', '_blank');
});

test('resume download preserves the original PDF byte for byte', async ({ page, request }) => {
  await page.goto('/');
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('link', { name: 'Download résumé', exact: true }).first().click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe('Satvik-Pandey-Resume.pdf');
  const response = await request.get('/Satvik-Pandey-Resume.pdf');
  expect(response.ok()).toBeTruthy();
  expect(sha(await response.body())).toBe(sha(readFileSync('Satvik-Pandey-Resume.pdf')));
});

test('copy email works with Clipboard API and legacy fallback', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/');
  await page.getByRole('button', { name: 'Copy email address' }).click();
  await expect(page.locator('#toast')).toHaveText('Email address copied.');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('pandeysatvik337@gmail.com');
  await page.evaluate(() => {
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: () => Promise.reject(new Error('Permission denied')) }, configurable: true });
    const original = document.execCommand.bind(document);
    window.fallbackAttempted = false;
    document.execCommand = command => { window.fallbackAttempted = command === 'copy'; return original(command); };
  });
  await page.getByRole('button', { name: 'Copy email address' }).click();
  expect(await page.evaluate(() => window.fallbackAttempted)).toBe(true);
  await expect(page.locator('#toast')).toHaveText(/copied|Select and copy/);
  await page.evaluate(() => { document.execCommand = () => false; });
  await page.getByRole('button', { name: 'Copy email address' }).click();
  await expect(page.locator('#toast')).toContainText('Select and copy');
});

test('command palette supports search, arrows, Enter, Escape and focus restoration', async ({ page }) => {
  await page.goto('/');
  const trigger = page.getByRole('button', { name: 'Open command palette', exact: true });
  await trigger.click();
  const dialog = page.locator('#command-dialog');
  const input = page.locator('#command-input');
  await expect(input).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(input).toHaveAttribute('aria-activedescendant', 'command-option-1');
  await page.keyboard.press('Shift+Tab');
  await expect(dialog.getByRole('button', { name: 'Close command palette' })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(input).toBeFocused();
  await input.fill('no-such-command');
  await expect(dialog).toContainText('No matching commands');
  await page.keyboard.press('Enter');
  await expect(dialog).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(trigger).toBeFocused();
  await page.keyboard.press('Control+k');
  await input.fill('Sentinel');
  await page.keyboard.press('Enter');
  await expect(dialog).not.toBeVisible();
  await expect(page.locator('#sentinel-case')).toHaveAttribute('open', '');
  await expect(page).toHaveURL(/#sentinel$/);
  await page.keyboard.press('Meta+k');
  await expect(dialog).toBeVisible();
  await page.keyboard.press('Escape');
});

test('command actions toggle theme, motion and download the resume', async ({ page }) => {
  await page.goto('/');
  for (const [query, attribute, value] of [['theme', 'data-theme', 'light'], ['animations', 'data-motion', 'off']]) {
    await page.keyboard.press('Control+k');
    await page.locator('#command-input').fill(query);
    await page.keyboard.press('Enter');
    await expect(page.locator('html')).toHaveAttribute(attribute, value);
  }
  await page.keyboard.press('Control+k');
  await page.locator('#command-input').fill('download resume');
  const download = page.waitForEvent('download');
  await page.keyboard.press('Enter');
  expect((await download).suggestedFilename()).toBe('Satvik-Pandey-Resume.pdf');
});

test('recruiter overview contains essentials and traps keyboard focus', async ({ page }) => {
  await page.goto('/');
  const trigger = page.getByRole('button', { name: 'Recruiter mode', exact: true });
  await trigger.click();
  const dialog = page.locator('#recruiter-dialog');
  await expect(dialog).toContainText('Expected graduation: 2029');
  await expect(dialog).toContainText('+91 73486 00994');
  await expect(dialog.locator('.recruiter-projects a')).toHaveCount(3);
  await dialog.getByRole('button', { name: 'Close recruiter overview' }).focus();
  await page.keyboard.press('Shift+Tab');
  await expect(dialog.getByRole('link', { name: 'LinkedIn', exact: true })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(dialog.getByRole('button', { name: 'Close recruiter overview' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(trigger).toBeFocused();
  await trigger.click();
  await dialog.getByRole('link', { name: /MedSage AI/ }).click();
  await expect(dialog).not.toBeVisible();
  await expect(page).toHaveURL(/#medsage$/);
});

test('architecture and skill categories connect explanations to projects', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.architecture-node')).toHaveCount(8);
  for (const name of ['API Request', 'ASGI Middleware', 'Redis Protection', 'RabbitMQ', 'Event Worker', 'PostgreSQL', 'Admin API', 'Dashboard']) {
    const node = page.locator('.architecture-node').filter({ hasText: name });
    await node.click();
    await expect(node).toHaveAttribute('aria-pressed', 'true');
    expect((await page.locator('#architecture-description').innerText()).length).toBeGreaterThan(50);
  }
  const tabs = page.getByRole('tab');
  await expect(tabs).toHaveCount(9);
  await tabs.first().focus();
  await page.keyboard.press('ArrowDown');
  await expect(page.getByRole('tab', { name: 'Programming languages' })).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByRole('tabpanel')).toContainText('Foundational knowledge');
  for (const tab of await tabs.all()) {
    await tab.click();
    await expect(tab).toHaveAttribute('aria-selected', 'true');
    await expect(page.getByRole('tabpanel').locator('.skill-item').first()).toBeVisible();
  }
  await page.getByRole('tab', { name: 'AI integration' }).click();
  await expect(page.getByRole('tabpanel')).toContainText('Gemini API');
  await page.getByRole('tabpanel').getByRole('link', { name: 'MedSage AI' }).click();
  await expect(page).toHaveURL(/#medsage$/);
});

test('theme and motion choices persist; OS reduced motion takes precedence', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Switch to light theme' }).click();
  await page.getByRole('button', { name: 'Disable animations' }).click();
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await expect(page.locator('html')).toHaveAttribute('data-motion', 'off');
  await page.getByRole('button', { name: 'Enable animations' }).click();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(page.locator('html')).toHaveAttribute('data-motion', 'off');
  await page.getByRole('button', { name: 'Enable animations' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-motion', 'off');
  await expect(page.locator('#toast')).toContainText('reduced-motion');
});

test('WebGL unavailable falls back to meaningful artwork and working controls', async ({ page }) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...args) { return type.startsWith('webgl') ? null : original.call(this, type, ...args); };
  });
  await page.goto('/');
  await expect(page.locator('#scene-status')).toHaveText('STATIC SYSTEM VIEW');
  await expect(page.locator('#scene-fallback')).toBeVisible();
  await page.getByRole('button', { name: 'Security', exact: true }).click();
  await expect(page.locator('#system-description')).toContainText('Redis-backed');
  await page.getByRole('button', { name: 'Recruiter mode' }).click();
  await expect(page.locator('#recruiter-dialog')).toBeVisible();
});

test('actual WebGL drawing pauses offscreen and when motion is disabled', async ({ page }) => {
  await page.addInitScript(() => {
    window.glDraws = 0;
    for (const method of ['drawElements', 'drawArrays']) {
      const original = WebGL2RenderingContext.prototype[method];
      WebGL2RenderingContext.prototype[method] = function (...args) { window.glDraws++; return original.apply(this, args); };
    }
  });
  await page.goto('/');
  await expect(page.locator('#scene-container')).toHaveClass(/webgl-ready/);
  await expect.poll(() => page.evaluate(() => window.glDraws)).toBeGreaterThan(0);
  await page.locator('#contact').scrollIntoViewIfNeeded();
  await page.waitForTimeout(150); // Allow the browser's IntersectionObserver callback to run.
  let count = await page.evaluate(() => window.glDraws);
  await page.waitForTimeout(250);
  expect(await page.evaluate(() => window.glDraws)).toBe(count);
  await page.locator('#system-stage').scrollIntoViewIfNeeded();
  await expect.poll(() => page.evaluate(() => window.glDraws)).toBeGreaterThan(count);
  await page.getByRole('button', { name: 'Disable animations' }).click();
  await page.waitForTimeout(150);
  count = await page.evaluate(() => window.glDraws);
  await page.waitForTimeout(250);
  expect(await page.evaluate(() => window.glDraws)).toBe(count);
});

test('production assets and original PDF work from a GitHub Pages subdirectory', async ({ page }) => {
  const dist = resolve('dist');
  const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.woff': 'font/woff', '.pdf': 'application/pdf' };
  const server = createServer((request, response) => {
    const url = new URL(request.url, 'http://localhost');
    if (!url.pathname.startsWith('/portfolio/')) { response.writeHead(404).end(); return; }
    const path = resolve(dist, decodeURIComponent(url.pathname.slice('/portfolio/'.length)) || 'index.html');
    if (!path.startsWith(dist)) { response.writeHead(403).end(); return; }
    try { response.writeHead(200, { 'Content-Type': types[extname(path)] || 'application/octet-stream' }).end(readFileSync(path)); }
    catch { response.writeHead(404).end(); }
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const base = `http://127.0.0.1:${server.address().port}/portfolio/`;
  try {
    const failures = [];
    page.on('response', response => { if (response.status() >= 400) failures.push(response.url()); });
    await page.goto(base);
    await expect(page.locator('#scene-container')).toHaveClass(/webgl-ready/);
    await expect(page.locator('h1')).toContainText('Satvik');
    const pdf = await page.request.get(new URL('Satvik-Pandey-Resume.pdf', base).href);
    expect(sha(await pdf.body())).toBe(sha(readFileSync('Satvik-Pandey-Resume.pdf')));
    const social = await page.request.get(new URL('social-preview.png', base).href);
    expect(social.ok()).toBe(true);
    expect(failures).toEqual([]);
  } finally { await new Promise(resolve => server.close(resolve)); }
});

test('mobile navigation works and essential controls remain visible', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto('/');
  const menu = page.locator('#menu-toggle');
  await menu.click();
  await expect(menu).toHaveAttribute('aria-expanded', 'true');
  await expect(page.getByRole('navigation').getByRole('link', { name: 'Work', exact: true })).toBeFocused();
  await page.getByRole('navigation').getByRole('link', { name: 'Contact', exact: true }).click();
  await expect(menu).toHaveAttribute('aria-expanded', 'false');
  await expect(page).toHaveURL(/#contact$/);
  await page.getByRole('button', { name: 'Recruiter mode', exact: true }).click();
  const rect = await page.locator('#recruiter-dialog').boundingBox();
  expect(rect.x).toBeGreaterThanOrEqual(0);
  expect(rect.width).toBeLessThanOrEqual(320);
});

test('every main navigation destination works without external page requests', async ({ page }) => {
  const remoteRequests = [];
  page.on('request', request => { if (!request.url().startsWith('http://127.0.0.1:4173/')) remoteRequests.push(request.url()); });
  await page.goto('/');
  for (const [name, id] of [['Work', 'projects'], ['Toolkit', 'skills'], ['Journey', 'about'], ['Contact', 'contact']]) {
    await page.getByRole('navigation').getByRole('link', { name, exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`#${id}$`));
    await expect(page.locator(`#${id}`)).toBeVisible();
  }
  await page.getByRole('link', { name: 'Satvik Pandey, home' }).click();
  await expect(page).toHaveURL(/#top$/);
  expect(remoteRequests).toEqual([]);
});

for (const width of [320, 390, 768, 1440, 1920]) {
  test(`responsive layout and clean console at ${width}px`, async ({ page }) => {
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
    await page.setViewportSize({ width, height: 1000 });
    await page.goto('/');
    await expect(page.locator('#scene-status')).toContainText(/INTERACTIVE|STATIC/);
    for (const theme of ['dark', 'light']) {
      if ((await page.locator('html').getAttribute('data-theme')) !== theme) await page.locator('#theme-toggle').click();
      for (const id of ['top', 'projects', 'skills', 'about', 'contact']) {
        await page.locator(`#${id}`).scrollIntoViewIfNeeded();
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      }
    }
    expect(errors).toEqual([]);
  });
}

for (const theme of ['dark', 'light']) {
  test(`automated WCAG accessibility scan in ${theme} theme and dialogs`, async ({ page }) => {
    await page.goto('/');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    if (theme === 'light') await page.locator('#theme-toggle').click();
    await page.locator('#contact').scrollIntoViewIfNeeded();
    const scan = () => new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
    expect((await scan()).violations).toEqual([]);
    await page.getByRole('button', { name: 'Recruiter mode', exact: true }).click();
    expect((await scan()).violations).toEqual([]);
    await page.keyboard.press('Escape');
    await page.keyboard.press('Control+k');
    expect((await scan()).violations).toEqual([]);
  });
}

test('primary content, case studies and resume work without JavaScript', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto('http://127.0.0.1:4173/');
  await expect(page.locator('h1')).toContainText('Satvik');
  await page.locator('#sentinel-case summary').click();
  await expect(page.locator('#sentinel-case')).toContainText('Known boundaries');
  await expect(page.locator('#gmail-contact')).toHaveAttribute('href', gmail);
  await context.close();
});
