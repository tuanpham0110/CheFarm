import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { onlineServer } from '../scripts/preview-online.mjs';

const server = onlineServer().listen(0, '127.0.0.1');
await once(server, 'listening');
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined });
try {
  const p = await browser.newPage({ hasTouch: true, viewport: { width: 390, height: 844 } });
  const errors = [];
  p.on('pageerror', (err) => errors.push(err.message));
  p.setDefaultTimeout(7500);
  const tap = (name) => p.getByRole('button', { name, exact: true }).tap();
  const step = (n) => p.locator('#hint[data-step="' + n + '"]').waitFor();
  const hint = () => p.locator('#hintAction').tap();
  const close = () => tap('Đóng');
  const touchField = async () => {
    await p.waitForFunction(() => !viewPlan && !S.jobs.length && lesson?.field != null);
    const [x, y] = await p.evaluate(() => {
      const [x, y] = plot(lesson.field);
      return [sx(x), sy(y)];
    });
    assert.ok(await p.evaluate(([x, y]) => document.elementFromPoint(x, y) === cv, [x, y]));
    await p.touchscreen.tap(x, y);
  };
  const advanceBy = (n) =>
    p.evaluate((n) => {
      for (let j = 0; j < n; j++) simulate(1);
      hud();
    }, n);
  await p.goto('http://127.0.0.1:' + server.address().port);
  await p.locator('#go').tap();
  await step(1);
  await tap('Tắt hướng dẫn');
  await p.reload();
  assert.equal(await p.locator('#hint').isVisible(), false);
  await tap('Thêm');
  await tap('Hướng dẫn chơi');
  assert.equal(await p.locator('.bookTopic').count(), 10);
  await p.getByText('Ghé vườn, đổi tên và chat', { exact: true }).tap();
  await p.getByText('Xem hàng xóm', { exact: true }).waitFor();
  await tap('Bật hướng dẫn từng bước');
  await step(1);
  await touchField();
  await step(2);
  assert.equal(await p.evaluate(() => S.gold), 257);
  await p.reload();
  await step(2);
  await p.evaluate(() => {
    S.water = 0;
    hud();
  });
  await hint();
  assert.equal(await p.evaluate(() => mode), 'well');
  await close();
  await p.evaluate(() => {
    S.water = 16;
    setTool(0);
    hud();
  });
  await hint();
  assert.equal(await p.evaluate(() => tool), -1);
  await touchField();
  await step(3);
  await advanceBy(25);
  await touchField();
  await step(4);
  await hint();
  for (let i = 0; i < 3; i++) await tap('Nhận thưởng');
  await close();
  await step(5);
  await hint();
  await tap('Xây');
  await advanceBy(6);
  await hint();
  await tap('Chạy máy');
  await close();
  await advanceBy(9);
  await hint();
  await tap('Thu mẻ');
  await tap('Mở nhiệm vụ để nhận thưởng');
  await tap('Nhận thưởng');
  await close();
  await p.reload();
  assert.deepEqual(await p.evaluate(() => [S.showTutorial, S.chapter, S.stock[1], S.gold]), [
    false,
    4,
    1,
    373,
  ]);
  await tap('Nhiệm vụ');
  await tap('Hướng dẫn chơi');
  await p.getByText('Đã hoàn thành', { exact: true }).waitFor();
  await p.getByText('Từ búp tươi đến gói chè', { exact: true }).tap();
  await tap('Xem dây chuyền');
  assert.equal(await p.evaluate(() => mode), 'factory');
  // Start a second farm to check legacy saves and automatic watering in rain.
  const old = await browser.newPage({ viewport: { width: 320, height: 568 }, hasTouch: true });
  old.on('pageerror', (err) => errors.push(err.message));
  old.setDefaultTimeout(7500);
  await old.goto(p.url());
  await old.locator('#go').tap();
  await old.evaluate(() => {
    delete S.showTutorial;
    save();
  });
  await old.reload();
  assert.equal(await old.locator('#hint').isVisible(), false);
  await old.getByRole('button', { name: 'Thêm', exact: true }).tap();
  await old.getByRole('button', { name: 'Hướng dẫn chơi' }).tap();
  await old.getByRole('button', { name: 'Bật hướng dẫn từng bước' }).tap();
  await old.evaluate(() => {
    act(1, 0);
    S.clock = 99;
    simulate(1);
    hud();
  });
  await old.locator('#hint[data-step="3"]').waitFor();
  assert.match(await old.locator('#hintText').textContent(), /Mưa/);
  assert.equal(await old.evaluate(() => S.water), 16);
  await old.evaluate(() => {
    simulate(20);
    add(0, cap());
    hud();
  });
  await old.locator('#hintAction').tap();
  assert.equal(await old.evaluate(() => mode), 'stock');
  assert.deepEqual(errors, []);
  console.log('OK • tắt và bật lại, lưu giữa chừng, năm bước hướng dẫn, mở cẩm nang sau khi xong');
} finally {
  await browser.close();
  server.close();
}
