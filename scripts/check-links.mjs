import { readFile, writeFile, mkdir } from 'node:fs/promises';

// Report availability only. A 403/429 is inconclusive, and never becomes a fabricated pass.
const html = await readFile(new URL('../dist/index.html', import.meta.url), 'utf8');
const urls = [...new Set([...html.matchAll(/href="(https:[^"]+)"/g)].map(match => match[1].replaceAll('&amp;', '&')))];
const results = [];
for (const url of urls) {
  if (url.startsWith('https://mail.google.com/')) {
    results.push({ url, status: 'not-requested', reason: 'Compose action is verified by the browser test without logging into Gmail.' });
    continue;
  }
  try {
    const response = await fetch(url, { redirect: 'follow', signal: AbortSignal.timeout(20000) });
    await response.body?.cancel();
    results.push({ url, status: response.status, finalUrl: response.url, available: response.ok });
    console.log(`${response.status} ${url}`);
  } catch (error) {
    results.push({ url, status: 'unverified', reason: error.message });
    console.log(`UNVERIFIED ${url}: ${error.message}`);
  }
}
await mkdir(new URL('../artifacts/qa/', import.meta.url), { recursive: true });
await writeFile(new URL('../artifacts/qa/external-links.json', import.meta.url), JSON.stringify(results, null, 2));
if (results.some(result => result.status === 404 || result.status === 410)) process.exitCode = 1;
