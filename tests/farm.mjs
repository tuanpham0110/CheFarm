import { chromium } from 'playwright';
import assert from 'node:assert/strict';
const b = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined });
try {
  const p = await b.newPage({ hasTouch: true, viewport: { width: 390, height: 844 } });
  const errors = [];
  p.on('pageerror', (e) => errors.push(e.message));
  await p.goto(new URL('../dist/index.html', import.meta.url).href);
  p.setDefaultTimeout(4000);
  const tap = (name) => p.getByRole('button', { name, exact: true }).tap();
  await p.locator('#go').tap();
  await tap('Sắp xếp');
  const loc = (i) => p.evaluate((i) => [sx(lotsMap[i][0]), sy(lotsMap[i][1] - 42)], i);
  await p.mouse.move(...(await loc(6)));
  await p.mouse.down();
  await p.mouse.move(...(await loc(15)), { steps: 10 });
  await p.mouse.up();
  assert.equal(await p.evaluate(() => draft[6]), 15);
  await p.touchscreen.tap(...(await loc(8)));
  await p.touchscreen.tap(...(await loc(11)));
  assert.equal(await p.evaluate(() => draft[11]), 8);
  await tap('Hoàn tác');
  assert.equal(await p.evaluate(() => draft[11]), 11);
  await tap('Lưu');
  await p.reload();
  assert.equal(await p.evaluate(() => S.positions[6]), 15);
  await p.setViewportSize({ width: 960, height: 540 });
  await p.waitForFunction(() => !tall);
  assert.ok(await p.evaluate(() => places[6][0] === lotsMap[15][0]));
  await tap('Sắp xếp');
  await tap('Mặc định');
  await tap('Hủy');
  assert.equal(await p.evaluate(() => S.positions[6]), 15);
  await p.setViewportSize({ width: 390, height: 844 });
  await p.waitForFunction(() => tall);
  await tap('Nhân công');
  // A clock boundary between taps must not let the seeder finish a job before pause.
  await p.clock.setFixedTime(new Date());
  await tap('Thuê · 24 vàng');
  await tap('Tạm dừng');
  await p.evaluate(() => {
    for (let i = 0; i < 7; i++) simulate(1);
  });
  assert.ok(await p.evaluate(() => S.paused[2] > 0 && S.output[2] === 0 && S.gold === 236));
  await tap('Tiếp tục');
  await p.evaluate(() => {
    closeP();
    add(8, 2);
    add(7, 3);
    hire(3, true);
    hire(0, true);
    S.water = 0;
    for (let j of chain) S.sites[j] = -1;
    hire(1);
    for (let i = 0; i < 130; i++) simulate(1);
    save();
  });
  const results = await p.evaluate(() => [
    S.gold,
    S.stock[7],
    S.stock[8],
    S.stock[6],
    S.output,
    S.en,
  ]);
  console.log('Bốn nhân sự', results);
  assert.deepEqual(results.slice(0, 3), [176, 0, 0]);
  assert.ok(results[3] > 0 && results[4].every((n) => n > 0) && results[5] === 32);
  await p.reload();
  assert.ok(await p.evaluate(() => roles.every((_, j) => onDuty(j))));
  await p.evaluate(() => {
    S.last -= 750;
    tick();
  });
  assert.ok(
    await p.evaluate(
      () =>
        roles.every((_, j) => !onDuty(j)) &&
        S.stock.every((n) => n >= 0) &&
        S.bins.every((x, j) => x.length === S.stock[j]),
    ),
  );
  await p.evaluate(() => {
    S.q[0] = [];
    S.stock[1] = 0;
    S.bins[1] = [];
    if (!S.stock[0]) add(0);
    homeCam();
  });
  await p.waitForTimeout(200);
  let xy = await p.evaluate(() => [sx(places[0][0]), sy(places[0][1]) + 21]);
  await p.touchscreen.tap(...xy);
  assert.equal(await p.evaluate(() => S.q[0].length), 1);
  assert.deepEqual(errors, []);
  console.log('OK • sắp xếp, lưu, đổi hướng, thuê, tạm dừng, tự động hóa, phím tắt');
} finally {
  await b.close();
}
