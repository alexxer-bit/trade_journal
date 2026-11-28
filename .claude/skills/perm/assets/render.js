// Рендер карусели: node render.js carousel.html out
// Кожен <section class="slide"> → out/slide-01.png … (1080×1350) + out/preview.png
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');

(async () => {
  const src = path.resolve(process.argv[2] || 'carousel.html');
  const outDir = path.resolve(process.argv[3] || 'out');
  fs.mkdirSync(outDir, { recursive: true });

  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1200, height: 1400 }, deviceScaleFactor: 1 });
  await page.goto('file://' + src, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);

  const slides = await page.$$('section.slide');
  const files = [];
  for (let i = 0; i < slides.length; i++) {
    const f = path.join(outDir, `slide-${String(i + 1).padStart(2, '0')}.png`);
    await slides[i].screenshot({ path: f });
    files.push(f);
  }

  // прев'ю: сітка по 4 слайди в ряд
  const imgs = files.map(f => `<img src="file://${f}">`).join('');
  await page.setContent(`<body style="margin:0;background:#222;padding:10px;display:grid;grid-template-columns:repeat(4,360px);gap:10px;width:max-content;height:max-content;align-content:start">
    <style>img{width:360px;height:450px}</style>${imgs}</body>`);
  await page.waitForLoadState('networkidle');
  await page.locator('body').screenshot({ path: path.join(outDir, 'preview.png') });

  await browser.close();
  console.log(`ok: ${files.length} слайдів → ${outDir}`);
})();
