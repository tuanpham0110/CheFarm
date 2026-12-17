function start() {
  let fresh = !S.started;
  const restored = recovered;
  offline = floor(clamp(now() - S.last, 0, 14400));
  if (fresh) {
    S.last = now();
    S.showTutorial = true;
  }
  S.started = true;
  $('intro').hidden = true;
  $('ui').hidden = false;
  setup();
  setupSocial();
  tick();
  hud();
  save();
  if (failed || stale) return;
  if (restored)
    say(
      fresh ? 'Bản lưu bị lỗi. Đã giữ bản lỗi và tạo nông trại mới.' : 'Đã phục hồi từ bản lưu cũ.',
    );
  else if (!fresh && offline >= 60)
    say('Chào mừng trở lại • Đã tính bù ' + floor(offline / 60) + ' phút');
}
let prev = 0;
function frame(ms) {
  requestAnimationFrame(frame);
  if (stale || document.hidden) return;
  if (ms - prev < 30) return;
  dt = min(0.1, (ms - prev) / 1000);
  prev = ms;
  t = ms / 1000;
  if (!S.started) opening();
  else {
    let delta = jobLast ? min(0.16, (ms - jobLast) / 1000) : 0;
    jobLast = ms;
    const currentJob = S.jobs[0];
    if (currentJob) farmerTick(delta);
    if (S.showTutorial) updateLesson(currentJob !== S.jobs[0]);
    if (visiting()) drawVisit();
    else world();
    if (!draft) drawNeighbors();
    if (S.showTutorial && !guide) drawLessonTarget();
    preview();
  }
}
setInterval(() => {
  if (!S.started || stale || document.hidden) return;
  let old = S.sales + S.sent,
    stage = S.chapter;
  tick();
  hud();
  if (mode === 'staff') {
    document.getElementById('staffGold').textContent = S.gold;
    document.querySelectorAll('[data-work]').forEach((el) => {
      let i = +el.dataset.work;
      el.textContent = (onDuty(i) ? workStatus(i) : 'Đã dừng') + ' · ' + S.output[i] + ' lượt';
    });
  }
  if (mode) {
    let refresh =
      (mode !== 'handbook' && old != S.sales + S.sent) ||
      stage != S.chapter ||
      ([
        'quests',
        'machine',
        'site',
        'stock',
        'ship',
        'market',
        'display',
        'factory',
        'village',
        'build',
      ].includes(mode) &&
        !!dirty);
    dirty = 0;
    document.querySelectorAll('[data-job]').forEach((a) => {
      let [j, k] = a.dataset.job.split('-'),
        job = S.q[j][k];
      if (job) a.textContent = Math.ceil(job.left) + 's';
    });
    document.querySelectorAll('[data-end]').forEach((a) => {
      let s = sec(+a.dataset.end);
      if (!s && a.textContent != 'Xong' && a.textContent != '0 giây') refresh = true;
      a.textContent = s ? s + ' giây' : 'Xong';
    });
    if (refresh) {
      let scroll = $('panel').scrollTop;
      drawP();
      $('panel').scrollTop = scroll;
    }
  }
  save();
}, 1000);
document.addEventListener('visibilitychange', () => {
  if (stale) return;
  tick();
  if (S.started && !document.hidden) hud();
  save();
});
window.onpagehide = save;
window.onresize = resize;
loadFarm();
if (typeof S.name !== 'string' || !playerName(S.name))
  S.name = 'Nông dân ' + (1000 + floor(Math.random() * 9000));
$('nickname').value = S.name;
$('nickname').onfocus = function () {
  this.select();
};
$('shareChoice').hidden = !villageOnline;
scene();
resize();
choose();
document.fonts.load('100px B').then(brand).catch(brand);
document.fonts.ready.then(brand);
if (S.started) start();
requestAnimationFrame(frame);
