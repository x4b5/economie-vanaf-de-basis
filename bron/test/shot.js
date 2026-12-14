// gebruik: node shot.js <hash> <breedte> <uit.png> [selector-om-te-tonen] [klik:selector ...] [wacht:ms] [thema:dark]
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const [hash, breed, uit, ...rest] = process.argv.slice(2);
  const browser = await chromium.launch();
  const thema = rest.find(r => r.startsWith('thema:'));
  const page = await browser.newPage({ viewport: { width: +breed, height: 900 }, deviceScaleFactor: 1, colorScheme: thema ? thema.slice(6) : 'light' });
  const fouten = [];
  page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') fouten.push(m.text()); });
  page.on('pageerror', e => fouten.push('PAGEERROR ' + e.message));
  await page.goto('file://' + path.resolve(__dirname, '../../index.html') + '#' + hash);
  await page.waitForTimeout(400);
  let doel = null;
  for (const r of rest) {
    if (r.startsWith('klik:')) { await page.click(r.slice(5)); await page.waitForTimeout(150); }
    else if (r.startsWith('wacht:')) await page.waitForTimeout(+r.slice(6));
    else if (r.startsWith('thema:')) continue;
    else doel = r;
  }
  if (doel) await page.locator(doel).first().screenshot({ path: uit });
  else await page.screenshot({ path: uit, fullPage: true });
  console.log(fouten.filter(f => !/fonts\.g/.test(f)).join('\n') || 'geen fouten');
  await browser.close();
})();
