// Reuse the game's own Canvas renderer and fonts for the website artwork.
import { chromium } from 'playwright';
import { writeFileSync } from 'node:fs';
import { page } from './build.mjs';

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined });
try {
  const tab = await browser.newPage();
  await tab.setContent(page());
  const art = await tab.evaluate(async () => {
    await document.fonts.ready;
    t = 0;
    brand();
    const icon = can(256, 256);
    ctx(icon, () => {
      box(0, 0, 256, 256, grad(0, 256, '#9ce07c', '#2d8849', '#176149'), 54);
      person(128, 310, 1.78, [0, 0, 0, 0], [0, 0, 2, 1, 0]);
    });
    const cover = can(1200, 630);
    ctx(cover, () => {
      c.drawImage(sky, -430, 0, 2050, 615);
      box(0, 490, 1200, 140, '#72a837');
      for (let j = 0; j < 4; j++)
        for (let i = -1; i < 10; i++) {
          const x = i * 148 + j * 31,
            y = 443 + j * 72 - Math.abs(x - 700) * 0.08;
          c.drawImage(bush, x - 140, y - 70, 280, 170);
          sprout(x, y - 28, 1.25);
        }
      person(936, 610, 3.28, [0, 0, 0, 0], [0, 0, 2, 1, 0]);
      c.drawImage($('logo'), -35, 88, 820, 254);
      txt('Trồng chè cùng bạn bè', 368, 374, 43, '#fffce2', '#315329', 11);
      for (let i = 0; i < 8; i++) c.drawImage(bush, i * 200 - 165, 551 + 20 * sin(i), 330, 190);
    });
    return [icon, cover].map((canvas) => canvas.toDataURL().split(',')[1]);
  });
  for (const [i, file] of ['farmer.png', 'che-farm.png'].entries())
    writeFileSync(new URL('../assets/' + file, import.meta.url), Buffer.from(art[i], 'base64'));
} finally {
  await browser.close();
}
