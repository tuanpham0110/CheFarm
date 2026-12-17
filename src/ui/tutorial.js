// Derive each suggestion from the same farm data as the quests. Only the
// preference is saved, so looking around or skipping never changes progress.
let lesson = null;
const lessonSteps = ['Gieo hạt', 'Tưới nước', 'Hái búp', 'Nhận thưởng', 'Làm héo'];

function nextLesson() {
  const tip = (step, icon, text, action, field) => ({ step, icon, text, action, field });
  const panel = (name) => () => openP(name);
  const plotTip = (step, icon, text, field) => {
    const needed = nextAction(field);
    if (tool >= 0 && needed >= 0 && tool !== needed)
      text = 'Chạm đây để bỏ dụng cụ và tìm ô cần ' + ['gieo', 'tưới', 'hái'][needed] + '.';
    return tip(
      step,
      icon,
      text,
      () => {
        setTool(-1);
        guide = pan = null;
        lookAtPlot(field);
      },
      field,
    );
  };
  const quests = tasks();
  const need = (n) => S.chapter <= n && !quests[n][2];
  const stage = need(0) ? 0 : need(1) ? 1 : need(2) ? 2 : S.chapter < 3 ? 3 : 4;
  const job = S.jobs[0];
  if (
    job &&
    (stage < 3 || (stage === 4 && built(0) && !S.stock[0] && !S.q[0].length && !completed()))
  )
    return tip(stage, 29, jobNames[job.a] + '… Đợi nhân vật làm xong.', panel('farm'));
  if (stage === 0) {
    if (S.gold < 3)
      return tip(0, 0, 'Cần 3 vàng. Mở quà hằng ngày hoặc bán hàng trong Kho.', panel('gift'));
    if (!S.en) return tip(0, 2, 'Cần 1 sức để gieo. Chạm để nghỉ chân.', panel('rest'));
    const field = S.plots.findIndex((p, i) => !p && i > 0 && i < S.land * 6);
    if (field >= 0) return plotTip(0, 40, 'Chạm ô + đang sáng để gieo với 3 vàng.', field);
  }
  if (stage === 3)
    return tip(3, 3, 'Mở nhiệm vụ, nhận từng phần thưởng để mở Giàn phơi.', panel('quests'));
  if (stage === 4) {
    const dryer = () => visit(0);
    if (completed())
      return tip(4, 7, 'Mẻ đầu đã xong! Mở nhiệm vụ để nhận thưởng.', panel('quests'));
    if (S.sites[0] > 0)
      return tip(4, 29, 'Giàn phơi đang xây. Còn ' + sec(S.sites[0]) + ' giây.', dryer);
    if (!built(0) && S.gold < costs[0])
      return tip(
        4,
        0,
        'Thiếu ' + (costs[0] - S.gold) + ' vàng để xây. Nhận quà hoặc bán hàng trong Kho.',
        panel('gift'),
      );
    if (!built(0))
      return tip(4, 11, 'Chạm đây, chọn Xây để dựng Giàn phơi với ' + costs[0] + ' vàng.', dryer);
    if (full(1)) return tip(4, 36, 'Kho chè héo đầy. Bán bớt một mẻ để có chỗ.', panel('stock'));
    if (ready(0)) return tip(4, 21, 'Chạm đây, chọn Thu để cất chè héo vào kho.', dryer);
    if (S.q[0].length)
      return tip(4, 29, 'Đang phơi chè. Còn ' + Math.ceil(S.q[0][0].left) + ' giây.', dryer);
    if (S.stock[0]) return tip(4, 21, 'Chạm đây để mở Giàn phơi, chọn Chạy 1 mẻ.', dryer);
  }
  // Rain, helpers or an earlier harvest can change which plot needs attention.
  const ripe = validJobs(2)[0];
  if (ripe != null) {
    if (full(0)) return tip(stage, 36, 'Kho búp đầy. Chạm để bán bớt một mẻ.', panel('stock'));
    if (!S.en) return tip(stage, 2, 'Cần 1 sức để hái. Chạm để nghỉ chân.', panel('rest'));
    return plotTip(stage, 42, 'Chạm ô có búp chè để hái khi lá còn non.', ripe);
  }
  let growing = -1;
  for (let i = 0; i < S.land * 6; i++) {
    const p = S.plots[i];
    if (p?.wet && (growing < 0 || p.g > S.plots[growing].g)) growing = i;
  }
  if (growing >= 0)
    return plotTip(
      stage,
      29,
      (S.weather === 1 ? 'Mưa đã tưới cây. ' : 'Chè đang lớn. ') +
        'Khoảng ' +
        secondsToBud(S.plots[growing]) +
        ' giây nữa có thể hái.',
      growing,
    );
  const dryPlots = validJobs(1);
  const dry = dryPlots.find((i) => i !== 0) ?? dryPlots[0];
  if (dry != null) {
    if (!S.water)
      return tip(stage, 1, 'Hết nước. Chạm đây để đến giếng múc miễn phí.', panel('well'));
    return plotTip(stage, 41, 'Chạm ô có giọt nước để tưới cho cây.', dry);
  }
  return tip(stage, 10, 'Chạm để xem công việc đang chờ.', panel('farm'));
}

function updateLesson(refresh = false) {
  const hint = $('hint');
  const hidden =
    !S.showTutorial ||
    S.chapter >= 4 ||
    !!mode ||
    menuOpen ||
    !!draft ||
    visiting() ||
    !$('chatDock').hidden ||
    $('gardens').open;
  if (hidden) {
    if (!hint.hidden) hint.hidden = true;
    return;
  }
  if (!refresh && !hint.hidden) return;
  hint.hidden = false;
  const next = nextLesson();
  if (!lesson || next.icon !== lesson.icon)
    ctx($('hintIcon'), () => {
      c.clearRect(0, 0, 80, 80);
      icon(next.icon, 40, 40, 70);
    });
  if (!lesson || next.step !== lesson.step) {
    $('hintTitle').textContent =
      next.step + 1 + '/' + lessonSteps.length + ' · ' + lessonSteps[next.step];
    hint.dataset.step = next.step + 1;
  }
  if (next.text !== lesson?.text) $('hintText').textContent = next.text;
  lesson = next;
}
function drawLessonTarget() {
  if ($('hint').hidden || lesson?.field == null || S.jobs.length) return;
  const [x, y] = plot(lesson.field);
  const px = sx(x),
    py = sy(y),
    w = cam.z * 106,
    h = cam.z * 67;
  c.save();
  c.lineWidth = 3;
  c.strokeStyle = '#ffec69';
  box(px - w / 2, py - h / 2, w, h, '#fff48822', min(14, h / 3));
  c.stroke();
  const tip = py - h / 2 - 4 + sin(t * 4) * 3;
  poly('#80401d', px - 12, tip - 12, px + 12, tip - 12, px, tip + 2);
  poly('#ffdf35', px - 9, tip - 11, px + 9, tip - 11, px, tip);
  c.restore();
}
function followLesson() {
  if (!S.showTutorial || S.chapter >= 4 || visiting() || draft) return;
  updateLesson(true);
  if (!$('hint').hidden) lesson.action();
}
function toggleLesson(enabled) {
  S.showTutorial = enabled && S.chapter < 4;
  closeP();
  updateLesson(true);
  save();
  if (S.showTutorial) followLesson();
  else say('Xem lại trong Thêm → Hướng dẫn chơi.');
}

function handbook() {
  let html =
    '<div class="bookIntro">' +
    ico(10, 38) +
    '<div><strong>Mẻ chè đầu tiên</strong><small>' +
    (S.chapter >= 4 ? 'Đã hoàn thành' : 'Gieo, tưới, hái, nhận thưởng và làm héo') +
    '</small></div></div>';
  if (S.chapter < 4) {
    html += btn(
      S.showTutorial ? 'Tiếp tục hướng dẫn' : 'Bật hướng dẫn từng bước',
      () => toggleLesson(true),
      true,
    );
    if (S.showTutorial) html += btn('Tắt hướng dẫn', () => toggleLesson(false));
  } else html += btn('Xem nhiệm vụ tiếp theo', () => openP('quests'), true);
  const topics = [
    [
      40,
      'Gieo, tưới và hái chè',
      'Chạm ô + để gieo với 3 vàng và 1 sức. Chạm giọt nước để tưới, rồi chờ búp xuất hiện. Hái trong 45 giây đầu để được giá tốt. Tưới lại gốc đã hái để có lứa mới.',
      'Mở Trồng trọt',
      'farm',
    ],
    [
      1,
      'Nước, năng lượng và thời tiết',
      'Múc nước miễn phí tại giếng. Trời mưa tự tưới cây, giông làm cây lớn chậm. Bạn hồi 1 sức mỗi 10 giây. Chạm tia sét để ăn cơm hồi đầy.',
      'Đến giếng',
      'well',
    ],
    [
      3,
      'Nhiệm vụ và mở khóa',
      'Chạm biểu tượng nhiệm vụ bên trái rồi chọn nút xanh ở nhiệm vụ đầu. Làm xong, nhận 35 vàng và 20 XP để chuyển sang nhiệm vụ mới. Nhận đủ ba phần thưởng đầu sẽ mở Giàn phơi.',
      'Xem nhiệm vụ',
      'quests',
    ],
    [
      21,
      'Từ búp tươi đến gói chè',
      'Xây và chạy lần lượt Giàn phơi, Máy sao, Máy vò, Lò sấy và Xưởng đóng gói. Ở mỗi trạm, chọn Chạy 1 mẻ, đợi xong rồi chọn Thu. Nhận thưởng trong Nhiệm vụ để mở trạm kế tiếp.',
      'Xem dây chuyền',
      'factory',
    ],
    [
      14,
      'Kho đầy hoặc thiếu nguyên liệu',
      'Khi ngăn ra đầy, máy tạm dừng. Bán bớt trong Kho, chuyển sang công đoạn tiếp theo hoặc mua thêm chỗ. Bạn cũng có thể mua gỗ để xây máy và giao đơn.',
      'Mở Kho',
      'stock',
    ],
    [
      16,
      'Bán hàng và giao đơn',
      'Sau khi đóng gói, nhận thưởng rồi xây Chợ phiên. Chọn một ô trống và bày chè. Tại Bến xe, chuẩn bị đúng loại, đủ số gói và 1 gỗ. Gửi xe khi đơn còn hơn 15 giây.',
      'Đến Chợ phiên',
      'market',
    ],
    [
      5,
      'Thuê người và sắp xếp nhà',
      'Chọn Nhân công bên trái để trả bằng vàng hoặc sản phẩm. Mỗi ca kéo dài 10 phút và có thể tạm dừng. Người gieo vẫn dùng 3 vàng mỗi ô. Trong Sắp xếp ở góc trên bên trái, kéo nhà đến ô mới rồi chọn Lưu.',
      'Xem nhân công',
      'staff',
    ],
    [
      39,
      'Điều khiển và lưu game',
      'Chạm nhân vật để làm ô gần nhất. Trong Trồng trọt, chọn dụng cụ rồi vuốt qua nhiều ô. Kéo bản đồ, dùng hai ngón để phóng to hoặc chạm nút tâm ngắm để về toàn cảnh. Game tự lưu trên trình duyệt này.',
    ],
  ];
  if (villageOnline)
    topics.push(
      [
        20,
        'Góp sức ở Hội làng',
        'Chọn Hội làng để góp tối đa 10 lượt hái mỗi ngày. Chè vẫn trong kho. Khi cả làng đạt 20 lượt, nhà đã góp được nhận 50 vàng trước 0 giờ Việt Nam.',
        'Mở Hội làng',
        'village',
      ],
      [
        6,
        'Ghé vườn, đổi tên và chat',
        'Vào Ghé vườn để đổi tên. Cả hai người cần mở vườn. Chọn Ghé thăm rồi chạm đất để đi lại. Mọi người cùng vườn đọc được Chat. Chọn Về nhà để trở về hoặc đóng vườn để ngừng chia sẻ.',
        'Xem hàng xóm',
        openGardens,
      ],
    );
  for (const [id, title, body, label, target] of topics) {
    html +=
      '<details class="bookTopic"><summary>' +
      ico(id, 26) +
      title +
      '</summary><p>' +
      body +
      '</p>' +
      (target ? btn(label, typeof target === 'string' ? () => openP(target) : target) : '') +
      '</details>';
  }
  return html;
}
