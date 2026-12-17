import { chromium } from 'playwright';
import { once } from 'node:events';
import assert from 'node:assert/strict';
import { serve } from '../scripts/server.mjs';
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined });
try {
  for (const target of ['dev', 'dist', 'file']) {
    const server = serve(target === 'dist').listen(0, '127.0.0.1');
    await once(server, 'listening');
    const url =
      target === 'file'
        ? new URL('../dist/index.html', import.meta.url).href
        : 'http://127.0.0.1:' + server.address().port;
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('requestfailed', (r) => errors.push(r.url()));
    try {
      await page.goto(url);
      await page.locator('#go').tap();
      await page.locator('#face').tap();
      await page.getByRole('button', { name: 'Gieo hạt', exact: true }).tap();
      await page.waitForFunction(() => S.jobs.length === 0 && S.gold === 257, null, {
        timeout: 10000,
      });
      await page.locator('#face').tap();
      await page.getByRole('button', { name: 'Tưới nước', exact: true }).tap();
      await page.waitForFunction(() => S.jobs.length === 0 && S.water === 15, null, {
        timeout: 10000,
      });
      await page.evaluate(() => {
        for (let i = 0; i < 25; i++) simulate(1);
      });
      await page.locator('#face').tap();
      await page.getByRole('button', { name: 'Hái chè', exact: true }).tap();
      await page.waitForFunction(() => S.harvest === 1, null, { timeout: 10000 });
      const result = await page.evaluate(() => {
        // Dùng đồng hồ mô phỏng để kiểm tra cơ chế game mà không chờ từng mẻ.
        const step = (n) => {
          for (let i = 0; i < n; i++) simulate(1);
        };
        const check = (ok, label) => {
          if (!ok) throw Error(label);
        };
        check(S.stock[0] === 1, 'Thu hoạch');
        for (let i = 0; i < 3; i++) claim();
        add(12, 10);
        for (const station of chain) {
          build(station);
          step(6);
          check(built(station), 'Xây ' + station);
          queue(station);
          step(15);
          check(ready(station) === 1, 'Hàng chờ ' + station);
          collect(station);
          claim();
        }
        check(S.stock[6] === 1, 'Đóng gói');
        build(7);
        step(6);
        openP('display', 0);
        document.querySelector('[aria-label="Bày chè"]').click();
        step(16);
        closeP();
        claim();
        check(S.sales === 1 && S.stock[6] === 0, 'Bán');
        build(12);
        step(6);
        add(6);
        let gold = S.gold;
        dispatch(0, S.orders[0].id);
        step(16);
        check(S.sent === 1 && S.gold > gold, 'Giao đơn');
        add(0);
        queue(0);
        add(1, cap());
        let time = S.q[0][0].left;
        step(20);
        check(S.q[0][0].left === time, 'Kho đầy');
        take(1, 1);
        step(15);
        collect(0);
        check(S.stock[1] === cap(), 'Chạy tiếp');
        take(1, 1);
        take(1, 1);
        add(0, 2);
        queue(0);
        queue(0);
        S.q[0][0].left = 0.25;
        simulate(1);
        check(S.q[0][1].left === pace(0) - 0.75, 'Chuyển phần giây còn lại qua mẻ sau');
        let clock = S.clock;
        S.last = now() - 35000;
        tick();
        check(Math.abs(S.clock - clock - 14400) < 0.01, 'Giới hạn offline');
        save();
        return [S.gold, S.sent, S.chapter];
      });
      await page.reload();
      assert.deepEqual(await page.evaluate(() => [S.gold, S.sent, S.chapter]), result);
      for (const [width, height] of [
        [320, 568],
        [844, 390],
        [1366, 768],
      ]) {
        await page.setViewportSize({ width, height });
        await page.waitForFunction(() => W === innerWidth && H === innerHeight);
        assert.ok(
          await page.evaluate(
            () => document.querySelector('#bar').getBoundingClientRect().bottom <= innerHeight,
          ),
        );
      }
      assert.deepEqual(errors, []);
      console.log('OK', target);
    } finally {
      await page.close();
      server.close();
    }
  }
} finally {
  await browser.close();
}
