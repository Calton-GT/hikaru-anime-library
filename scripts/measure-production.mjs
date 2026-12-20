import {createRequire} from 'node:module';
import {pathToFileURL} from 'node:url';
import {mkdir, writeFile} from 'node:fs/promises';
const require = createRequire(new URL('../frontend/package.json', import.meta.url));
const {chromium} = require('@playwright/test');
const {default: lighthouse} = await import(pathToFileURL(require.resolve('lighthouse')));
const {launch} = await import(pathToFileURL(require.resolve('chrome-launcher')));
const url = process.argv[2] || 'https://hikaru-anime-library.vercel.app/';
await mkdir('docs/evidence', {recursive: true});
const rows = [];
for (let run = 1; run <= 3; run++) {
  const chrome = await launch({chromePath: chromium.executablePath(), chromeFlags: ['--headless=new', '--disable-gpu', '--no-sandbox']});
  try {
    const result = await lighthouse(url, {port: chrome.port, output: ['json', 'html'], onlyCategories: ['performance'], formFactor: 'desktop', screenEmulation: {mobile: false, width: 1350, height: 940, deviceScaleFactor: 1, disabled: false}, throttlingMethod: 'simulate', logLevel: 'error'});
    await writeFile(`docs/evidence/lighthouse-production-${run}.json`, result.report[0]);
    await writeFile(`docs/evidence/lighthouse-production-${run}.html`, result.report[1]);
    const resources = result.lhr.audits['network-requests'].details.items.filter(r => r.resourceType === 'Script');
    rows.push({run, measuredAt: new Date().toISOString(), url, finalUrl: result.lhr.finalDisplayedUrl, mode: 'production, desktop, simulated throttling, fresh Chrome profile per run', initialJsResourceBytes: resources.reduce((a,r)=>a+r.resourceSize,0), initialJsTransferBytes: resources.reduce((a,r)=>a+r.transferSize,0), FCP_ms: result.lhr.audits['first-contentful-paint'].numericValue, LCP_ms: result.lhr.audits['largest-contentful-paint'].numericValue, performance: result.lhr.categories.performance.score, runtimeError: result.lhr.runtimeError || null, chrome: result.lhr.environment.hostUserAgent});
    console.log(rows.at(-1));
  } finally {
    await chrome.kill();
  }
}
const median = key => rows.map(r => r[key]).sort((a, b) => a - b)[1];
await writeFile('docs/evidence/metrics-production.json', JSON.stringify({runs: rows, median: {FCP_ms: median('FCP_ms'), LCP_ms: median('LCP_ms'), performance: median('performance')}}, null, 2));
const keys = ['run', 'measuredAt', 'url', 'initialJsResourceBytes', 'initialJsTransferBytes', 'FCP_ms', 'LCP_ms', 'performance'];
await writeFile('docs/production-metrics.csv', keys.join(',') + '\n' + rows.map(r => keys.map(k => r[k]).join(',')).join('\n') + '\n');
