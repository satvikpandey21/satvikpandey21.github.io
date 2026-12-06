import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

const profileTargets = {
  GitHub: 'https://github.com/satvikpandey21',
  LinkedIn: 'https://www.linkedin.com/in/satvik-pandey-27952a436/',
};

for (const theme of ['dark', 'light']) {
  test(`contact buttons stay prominent and fit every viewport in ${theme} mode`, async ({ page }) => {
    await page.goto('/');
    if (theme === 'light') await page.locator('#theme-toggle').click();
    for (const width of [320, 390, 768, 1440]) {
      await page.setViewportSize({ width, height: 1000 });
      const group = page.locator('#contact .social-links');
      await group.scrollIntoViewIfNeeded();
      await expect(group.getByRole('link')).toHaveCount(3);
      const groupRect = await group.boundingBox();
      for (const label of ['GitHub', 'LinkedIn', 'Download Resume']) {
        const button = group.getByRole('link', { name: label, exact: true });
        const metrics = await button.evaluate(el => {
          const style = getComputedStyle(el);
          const rect = el.getBoundingClientRect();
          const linear = channel => { const c = channel / 255; return c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; };
          const luminance = color => {
            const rgb = color.match(/[\d.]+/g).slice(0, 3).map(Number).map(linear);
            return .2126 * rgb[0] + .7152 * rgb[1] + .0722 * rgb[2];
          };
          const foreground = luminance(style.color);
          const background = luminance(style.backgroundColor);
          return {
            height: rect.height, width: rect.width, left: rect.left, right: rect.right,
            font: parseFloat(style.fontSize), weight: parseInt(style.fontWeight),
            border: parseFloat(style.borderWidth), padding: parseFloat(style.paddingLeft),
            cursor: style.cursor, shadow: style.boxShadow,
            contrast: (Math.max(foreground, background) + .05) / (Math.min(foreground, background) + .05),
          };
        });
        expect(metrics.height).toBeGreaterThanOrEqual(48);
        expect(metrics.font).toBeGreaterThanOrEqual(15);
        expect(metrics.font).toBeLessThanOrEqual(16);
        expect(metrics.weight).toBeGreaterThanOrEqual(500);
        expect(metrics.border).toBeGreaterThanOrEqual(1);
        expect(metrics.padding).toBeGreaterThanOrEqual(20);
        expect(metrics.cursor).toBe('pointer');
        expect(metrics.shadow).not.toBe('none');
        expect(metrics.contrast).toBeGreaterThanOrEqual(4.5);
        expect(metrics.left).toBeGreaterThanOrEqual(0);
        expect(metrics.right).toBeLessThanOrEqual(width);
        if (width <= 390) expect(Math.abs(metrics.width - groupRect.width)).toBeLessThan(1);
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    }
  });
}

test('contact profile buttons retain exact external targets and PDF download', async ({ page, request }) => {
  await page.goto('/');
  const group = page.locator('#contact .social-links');
  for (const [name, url] of Object.entries(profileTargets)) {
    const button = group.getByRole('link', { name, exact: true });
    await expect(button).toHaveAttribute('href', url);
    await expect(button).toHaveAttribute('target', '_blank');
    await expect(button).toHaveAttribute('rel', 'noopener noreferrer');
    await expect(button.locator('[data-icon="external"] svg')).toBeAttached();
    await page.context().route(url, route => route.fulfill({ status: 200, body: 'External profile target verified' }));
    const popupPromise = page.waitForEvent('popup');
    await button.click();
    const popup = await popupPromise;
    await popup.waitForLoadState();
    expect(popup.url()).toBe(url);
    await popup.close();
  }
  const resume = group.getByRole('link', { name: 'Download Resume', exact: true });
  await expect(resume).toHaveAttribute('download', '');
  await expect(resume.locator('[data-icon="download"] svg')).toBeAttached();
  const downloadPromise = page.waitForEvent('download');
  await resume.click();
  expect((await downloadPromise).suggestedFilename()).toBe('Satvik-Pandey-Resume.pdf');
  const response = await request.get('/Satvik-Pandey-Resume.pdf');
  expect(response.ok()).toBe(true);
  const sha = buffer => createHash('sha256').update(buffer).digest('hex');
  expect(sha(await response.body())).toBe(sha(readFileSync('Satvik-Pandey-Resume.pdf')));
});

test('contact actions show keyboard focus and honor both motion controls', async ({ page }) => {
  await page.goto('/');
  const github = page.locator('#contact .social-links').getByRole('link', { name: 'GitHub', exact: true });
  await page.locator('.phone-link').focus();
  await page.keyboard.press('Tab');
  await expect(github).toBeFocused();
  await expect(github).toHaveCSS('outline-style', 'solid');
  await expect(github).toHaveCSS('outline-width', '3px');
  await github.hover();
  await expect.poll(() => github.evaluate(el => new DOMMatrix(getComputedStyle(el).transform).m42)).toBe(-2);
  await page.getByRole('button', { name: 'Disable animations' }).click();
  await github.hover();
  await expect(github).toHaveCSS('transform', 'none');
  await expect(github).toHaveCSS('transition-duration', '0s');
  await page.getByRole('button', { name: 'Enable animations' }).click();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await github.hover();
  await expect(github).toHaveCSS('transform', 'none');
  await expect(github).toHaveCSS('transition-duration', '0s');
});

test('audited recruiter and project profile actions have clear button affordance', async ({ page }) => {
  await page.goto('/');
  for (const id of ['sentinel', 'medsage', 'nova']) {
    const source = page.locator(`#${id}`).getByRole('link', { name: 'Source code', exact: true });
    await expect(source).toHaveCSS('font-size', '15px');
    expect((await source.boundingBox()).height).toBeGreaterThanOrEqual(48);
  }
  await page.getByRole('button', { name: 'Recruiter mode', exact: true }).click();
  const dialog = page.locator('#recruiter-dialog');
  for (const name of ['GitHub', 'LinkedIn', 'Download Resume']) {
    const action = dialog.getByRole('link', { name, exact: true });
    await expect(action).toHaveCSS('font-size', '15px');
    expect((await action.boundingBox()).height).toBeGreaterThanOrEqual(48);
  }
});
