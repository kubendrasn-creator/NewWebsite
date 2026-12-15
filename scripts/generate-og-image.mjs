// scripts/generate-og-image.mjs
// Renders public/og-image.png, the picture shown when the site is shared
// (LinkedIn, WhatsApp, Slack...). Run: node scripts/generate-og-image.mjs
// Favicons are hand-made and live in public/; this script does not touch them.
import { chromium } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const publicDir = path.resolve(__dirname, '../public');

async function generate() {
  const browser = await chromium.launch();
  const page = await browser.newPage();

  // Render the 1200x630 share image (OG). Text mirrors src/content/home.yaml
  //    (hero) and the six service short titles; colours are the light-theme
  //    tokens from src/styles/global.css; font is the site's Plus Jakarta Sans.
  //    Re-run this script whenever the home headline changes.
  const logoDataUri = 'data:image/png;base64,' + fs.readFileSync(path.join(publicDir, 'logo.png')).toString('base64');
  const fontDataUri = 'data:font/woff2;base64,' + fs.readFileSync(path.join(publicDir, 'fonts/plus-jakarta-sans-latin.woff2')).toString('base64');
  const services = ['Modernization', 'Product Engineering', 'Custom Apps', 'Cloud SaaS', 'Testing & QA', 'Analytics'];

  const ogHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <style>
    @font-face { font-family: 'Plus Jakarta Sans'; font-weight: 400 800; src: url('${fontDataUri}') format('woff2'); }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      width: 1200px; height: 630px; overflow: hidden; position: relative;
      font-family: 'Plus Jakarta Sans', sans-serif; color: #003074;
      background: radial-gradient(circle at 88% 12%, #eef7fd 0%, transparent 55%), #ffffff;
      padding: 64px 80px; display: flex; flex-direction: column;
    }
    /* Brand slab on the right, slanted 8deg like the site's sections. */
    .slab {
      position: absolute; inset-block: 0; right: -120px; width: 360px;
      background: #0070a8; transform: skewX(-8deg); transform-origin: bottom;
    }
    .slab::after {
      content: ''; position: absolute; top: 96px; left: 96px; width: 22px; height: 22px;
      border-radius: 60% 0 60% 60%; transform: rotate(-45deg) skewX(8deg); background: #f39c12;
    }
    .logo { height: 54px; width: auto; align-self: flex-start; }
    .main { margin-top: auto; max-width: 900px; position: relative; }
    .eyebrow { display: flex; align-items: center; gap: 10px; font-size: 18px; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; color: #0070a8; }
    .eyebrow::before { content: ''; width: 9px; height: 9px; border-radius: 999px; background: #f39c12; }
    h1 { margin-top: 18px; font-size: 60px; font-weight: 800; line-height: 1.04; letter-spacing: -0.035em; }
    h1 em { font-style: normal; position: relative; color: #0088cc; }
    h1 em::after { content: ''; position: absolute; left: 2px; right: 6px; bottom: -6px; height: 6px; border-radius: 999px; background: #f39c12; transform: rotate(-2deg); }
    p { margin-top: 22px; font-size: 24px; line-height: 1.4; color: #3d4f66; max-width: 760px; }
    .foot { margin-top: auto; padding-top: 26px; border-top: 1px solid #d4e8f7; max-width: 900px; display: flex; flex-wrap: nowrap; gap: 18px; font-size: 16px; font-weight: 700; color: #0070a8; }
    .foot span + span::before { content: '·'; margin-right: 18px; color: #9bb3c9; }
  </style>
</head>
<body>
  <div class="slab"></div>
  <img class="logo" src="${logoDataUri}" alt="" />
  <div class="main">
    <div class="eyebrow">Software modernization and engineering since 2016</div>
    <h1><em>Modern</em> software, without<br>stopping the business you run.</h1>
    <p>We rebuild, extend and test the systems your business depends on, in stages, with one accountable team.</p>
  </div>
  <div class="foot">${services.map((s) => `<span>${s}</span>`).join('')}</div>
</body>
</html>`;

  await page.setViewportSize({ width: 1200, height: 630 });
  await page.setContent(ogHtml, { waitUntil: 'networkidle' });
  await page.screenshot({ path: path.join(publicDir, 'og-image.png'), type: 'png' });
  console.log('Generated public/og-image.png (1200x630)');

  await browser.close();
  
}

generate().catch(err => {
  console.error(err);
  process.exit(1);
});
