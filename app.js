(function () {
  var M = window.Model;
  var $ = function (s) { return document.querySelector(s); };
  var nf = function (x, d) {
    d = d || 0;
    return x.toLocaleString('ru-RU', { minimumFractionDigits: d, maximumFractionDigits: d });
  };
  var S = { period: 'aug', funnel: 'warm', day: 'normal', n: 7, sched: 5, reserve: 20 };
  var TO_PREV = { jul: 'к июню', aug: 'к июлю' };
  var DAY_HINT = {
    normal: function (m) { return m.name + ': ' + m.warm + ' тёплых контактов в день'; },
    launch: function () { return 'День живого запуска: в среднем ' + M.LAUNCH.avg + ' новых контактов'; },
    peak: function () { return 'Максимальный пик: ' + M.LAUNCH.peak + ' контактов, до ' + M.LAUNCH.hotPeak + ' горячих заявок в день'; }
  };

  function month() { return M.MONTHS.filter(function (m) { return m.id === S.period; })[0]; }
  function reserve() { return S.reserve / 100; }
  function normalDay() {
    var m = month(), h = M.workHours(m.warm), ps = M.perShift(h), base = M.baseStaff(ps, S.sched);
    return { hours: h, ps: ps, base: base, total: M.withReserve(base, reserve()) };
  }
  function scen() {
    var w = M.scenarioWarm(S.day, month()), h = M.workHours(w), ps = M.perShift(h), base = M.baseStaff(ps, S.sched);
    return { warm: w, hours: h, ps: ps, base: base, total: M.withReserve(base, reserve()) };
  }
  function resetN() { S.n = scen().ps; }
  function tile(k, v, s, cls) {
    return '<div class="tile ' + (cls || '') + '"><div class="k">' + k + '</div><div class="v">' + v + '</div><div class="s">' + s + '</div></div>';
  }

  function renderHero() {
    var m = month(), i = M.MONTHS.indexOf(m), p = M.MONTHS[i - 1], d = normalDay();
    var wSub = p ? '+' + M.pct(m.warm, p.warm) + '% ' + TO_PREV[m.id] : 'первый месяц наблюдения';
    var hSub = p ? '+' + M.pct(m.hot, p.hot) + '% ' + TO_PREV[m.id] : 'первый месяц наблюдения';
    $('#heroTiles').innerHTML =
      tile('Тёплые контакты в день', m.warm, wSub) +
      tile('Горячие заявки в день', m.hot, hSub) +
      tile('Менеджеров нужно в смену', d.ps, nf(d.hours, 1) + ' ч работы в день, 7 ч на менеджера') +
      tile('Штат с резервом', d.total, d.base + ' по графику ' + (S.sched === 5 ? '5/2' : '6/1') + ' + резерв ' + S.reserve + '%', 'hl');
  }

  function barChart(key, color, soft) {
    var W = 320, H = 190, y0 = 158, ph = 120, bw = 64, xs = [34, 128, 222];
    var max = Math.max.apply(null, M.MONTHS.map(function (m) { return m[key]; })) * 1.12;
    var out = '<svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + (key === 'warm' ? 'Тёплые контакты' : 'Горячие заявки') + ' в день по месяцам">';
    out += '<line class="base" x1="10" x2="' + (W - 10) + '" y1="' + y0 + '" y2="' + y0 + '"/>';
    M.MONTHS.forEach(function (m, i) {
      var h = m[key] / max * ph, y = y0 - h, x = xs[i], r = 5, sel = m.id === S.period;
      var path = 'M' + x + ',' + y0 + 'V' + (y + r) + 'Q' + x + ',' + y + ' ' + (x + r) + ',' + y + 'H' + (x + bw - r) + 'Q' + (x + bw) + ',' + y + ' ' + (x + bw) + ',' + (y + r) + 'V' + y0 + 'Z';
      out += '<g class="bar-g" data-act="period" data-v="' + m.id + '" tabindex="0" role="button" aria-pressed="' + sel + '" aria-label="' + m.name + ': ' + m[key] + '">' +
        '<title>' + m.name + ': ' + m[key] + ' в день</title>' +
        '<path d="' + path + '" fill="' + color + '" opacity="' + (sel ? 1 : 0.4) + '"/>' +
        '<text class="val" x="' + (x + bw / 2) + '" y="' + (y - 8) + '" text-anchor="middle" style="font-weight:' + (sel ? 800 : 600) + '">' + m[key] + '</text>' +
        '<text class="mo" x="' + (x + bw / 2) + '" y="' + (y0 + 22) + '" text-anchor="middle" style="' + (sel ? 'font-weight:700;fill:var(--ink)' : '') + '">' + m.name + '</text></g>';
    });
    return out + '</svg>';
  }

  function renderDynamics() {
    $('#chartWarm').innerHTML = barChart('warm', 'var(--accent)');
    $('#chartHot').innerHTML = barChart('hot', 'var(--hot)');
    $('#warmGrow').textContent = '×' + nf(176 / 92, 1) + ' за два месяца';
    $('#hotGrow').textContent = '×' + nf(18 / 9, 1) + ' за два месяца';
    var a = M.MONTHS[2];
    $('#launchTiles').innerHTML =
      tile('День запуска: тёплых контактов в среднем', M.LAUNCH.avg, '×' + nf(M.LAUNCH.avg / a.warm, 1) + ' к августовскому дню') +
      tile('Максимальный пик за день', M.LAUNCH.peak, '×' + nf(M.LAUNCH.peak / a.warm, 1) + ' к августовскому дню') +
      tile('Пик горячих заявок за день', M.LAUNCH.hotPeak, '×' + nf(M.LAUNCH.hotPeak / a.hot, 1) + ' к августовскому дню');
  }

  function renderFlow() {
    var m = month(), h = M.workHours(m.warm);
    $('#flowTiles').innerHTML =
      tile('Контактов приходит с 18:30 до 22:30', '64%', 'за 4 часа из 24') +
      tile('Отдел обрабатывает заявки', '7 дней', 'каждую неделю, без выходных') +
      tile('Обычно длится пиковая нагрузка запуска', '2 дня', 'в эти дни поток ×2–4') +
      tile('Менеджеров одновременно в окне (' + m.name.toLowerCase() + ')', '≈' + nf(M.eveningConcurrent(h), 1), 'если 64% работы приходится на 4 часа', 'hl');
  }

  function renderFunnel() {
    var f = M.FUNNELS[S.funnel], names = ['Начали диалог', 'Оформили заказ или внесли деньги', 'Полностью оплатили за 14 дней'];
    var cls = S.funnel === 'hot' ? 'hot' : '', m = month();
    var html = '';
    f.steps.forEach(function (v, i) {
      var conv = i === 0 ? 'от всех обращений' : nf(v / f.steps[i - 1] * 100) + '% от предыдущего шага';
      html += '<div class="frow"><div class="top"><span>' + names[i] + '</span><b>' + v + ' из 100</b></div><div class="track"><div class="fill ' + cls + '" style="width:' + v + '%"></div></div><div class="conv">' + conv + '</div></div>';
    });
    var vol = S.funnel === 'hot' ? m.hot : m.warm;
    var pay = vol * f.steps[2] / 100;
    html += '<div class="compare ' + cls + '">В периоде «' + m.name + '» из потока ' + vol + ' в день ждём около <b>' + nf(pay, 1) + ' оплат в день</b>. Горячая заявка доходит до оплаты в ' + nf(43 / 7, 1) + ' раза чаще: 43 против 7 из 100.</div>';
    $('#funnelBody').innerHTML = html;
  }

  function renderCalc() {
    var m = month(), c = scen(), l = M.load(c.hours, S.n), st = M.status(l);
    var labels = { deficit: 'Дефицит: очередь будет расти', balance: 'Баланс: нагрузка в норме', reserve: 'Резерв: есть запас на пики и отсутствия' };
    $('#dayHint').textContent = DAY_HINT[S.day](m) + '. Нужно ' + nf(c.hours, 1) + ' ч работы в день.';
    $('#nRange').value = S.n; $('#nOut').textContent = S.n;
    $('#resRange').value = S.reserve; $('#resOut').textContent = S.reserve + '%';
    $('#loadBig').textContent = nf(c.hours / S.n, 1) + ' ч из 7 · ' + nf(l * 100) + '%';
    $('#badgeWrap').innerHTML = '<span class="badge ' + st + '">' + labels[st] + '</span>';
    var maxL = 1.5, w = Math.min(l, maxL) / maxL * 100;
    $('#gauge').innerHTML = '<div class="f ' + st + '" style="width:' + w + '%"></div><i style="left:' + (0.85 / maxL * 100) + '%"></i><i style="left:' + (1 / maxL * 100) + '%"></i>';
    $('#gaugeLbl').innerHTML = '<span style="left:0">0%</span><span style="left:' + (0.85 / maxL * 100) + '%">85%</span><span style="left:' + (1 / maxL * 100) + '%">100%</span><span style="left:100%;transform:translateX(-100%)">150%</span>';
    $('#res3').innerHTML =
      tile('Расчётная потребность', c.ps, 'в смену') +
      tile('Базовый штат ' + (S.sched === 5 ? '5/2' : '6/1'), c.base, 'человек') +
      tile('Штат с резервом', c.total, '+' + S.reserve + '%', 'hl');
    $('#calcLine').textContent = 'При ' + S.n + ' в смену на тёплых контактах: ' + nf(c.warm / S.n, 1) + ' контакта на менеджера в день. Для такой смены нужно ' + M.baseStaff(S.n, S.sched) + ' человек в штате по графику ' + (S.sched === 5 ? '5/2' : '6/1') + '.';
  }

  function syncSeg() {
    document.querySelectorAll('button[data-act]').forEach(function (b) {
      var k = b.dataset.act;
      if (k === 'period' || k === 'funnel' || k === 'day' || k === 'sched') b.setAttribute('aria-pressed', String(S[k]) === b.dataset.v);
    });
  }

  function renderAll() { syncSeg(); renderHero(); renderDynamics(); renderFlow(); renderFunnel(); renderCalc(); save(); }
  function save() { try { if (window.claude && window.claude.hot && window.claude.hot.snapshot) window.claude.hot.snapshot(function () { return JSON.parse(JSON.stringify(S)); }); } catch (e) {} }

  function openRec() {
    var m = M.MONTHS[2], h = M.workHours(m.warm), ps = M.perShift(h), base = M.baseStaff(ps, S.sched), tot = M.withReserve(base, reserve());
    var ev = M.eveningConcurrent(h);
    var hl = M.workHours(M.LAUNCH.avg), pl = M.perShift(hl), hp = M.workHours(M.LAUNCH.peak), pp = M.perShift(hp);
    var next = Math.round(m.warm * (m.warm / M.MONTHS[1].warm)), nps = M.perShift(M.workHours(next));
    var sch = S.sched === 5 ? '5/2' : '6/1';
    $('#recBody').innerHTML =
      '<button type="button" class="x" data-act="close-rec" aria-label="Закрыть">×</button>' +
      '<h2 id="recTitle">Переходить на собственный отдел, поэтапно</h2>' +
      '<p style="margin-top:10px;color:var(--mute)">Взять на себя штатный поток, а пики запусков оставить подрядчику.</p>' +
      '<h3>Почему</h3><ol>' +
      '<li><b>Скорость.</b> Медиана первого ответа 8 ч 40 мин, за 15 минут отвечают 6%. Горячая заявка доходит до оплаты в 43% случаев, тёплый контакт в 7%.</li>' +
      '<li><b>Вечерний поток.</b> 64% контактов приходят с 18:30 до 22:30. В это окно одновременно нужно около ' + nf(ev, 1) + ' менеджера.</li>' +
      '<li><b>Рост.</b> Поток растёт на 38–39% в месяц. Если темп сохранится, в следующем месяце потребуется около ' + nps + ' менеджеров в смену вместо ' + ps + '.</li>' +
      '<li><b>Управляемость.</b> У подрядчика в среднем хватает людей (около 57 ч активности против 48 ч работы), а ответ всё равно медленный. График и срок ответа проще держать в своей команде.</li></ol>' +
      '<h3>Как</h3><ul>' +
      '<li>Штат на августовский поток при графике ' + sch + ' и резерве ' + S.reserve + '%:</li></ul>' +
      '<div class="staff">' + tile('В смену', ps, 'расчёт') + tile('Базовый штат', base, 'человек') + tile('С резервом', tot, 'человек', 'hl') + '</div>' +
      '<ul style="margin-top:12px">' +
      '<li>Смены собирать под вечернее окно 18:30–22:30. Целевой срок ответа на горячую заявку: 15 минут.</li>' +
      '<li>Начать с горячих заявок и вечерней смены, потом передать тёплые контакты.</li>' +
      '<li>Пики запусков оставить подрядчику. Свой штат под средний день запуска потребовал бы ' + pl + ' человек в смену (около ' + M.baseStaff(pl, S.sched) + ' в штате), под пик ' + pp + ' в смену (около ' + M.baseStaff(pp, S.sched) + ').</li></ul>' +
      '<div class="caveat">В данных нет стоимости подрядчика и зарплат, поэтому сравнение по деньгам нужно сделать отдельно до решения.</div>' +
      '<div class="acts"><button type="button" class="btn" data-act="goto-calc">Открыть калькулятор штата</button><button type="button" class="btn ghost" data-act="close-rec">Закрыть</button></div>';
    var d = $('#recDlg');
    if (d.showModal) { if (!d.open) d.showModal(); } else d.setAttribute('open', '');
  }
  function closeRec() { var d = $('#recDlg'); if (d.close) d.close(); else d.removeAttribute('open'); }

  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-act]');
    if (e.target === $('#recDlg')) { closeRec(); return; }
    if (!el) return;
    var a = el.dataset.act, v = el.dataset.v;
    if (a === 'period') { S.period = v; if (S.day === 'normal') resetN(); }
    else if (a === 'funnel') S.funnel = v;
    else if (a === 'day') { S.day = v; resetN(); }
    else if (a === 'sched') S.sched = Number(v);
    else if (a === 'open-rec') { openRec(); return; }
    else if (a === 'close-rec') { closeRec(); return; }
    else if (a === 'goto-calc') { closeRec(); $('#calc').scrollIntoView({ behavior: 'smooth' }); return; }
    renderAll();
  });
  document.addEventListener('keydown', function (e) {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('g[data-act]')) { e.preventDefault(); e.target.dispatchEvent(new MouseEvent('click', { bubbles: true })); }
  });
  $('#nRange').addEventListener('input', function (e) { S.n = Number(e.target.value); renderCalc(); save(); });
  $('#resRange').addEventListener('input', function (e) { S.reserve = Number(e.target.value); renderHero(); renderCalc(); save(); });

  function start(d) {
    d = d || {};
    if (M.MONTHS.some(function (m) { return m.id === d.period; })) S.period = d.period;
    if (M.FUNNELS[d.funnel]) S.funnel = d.funnel;
    if (['normal', 'launch', 'peak'].indexOf(d.day) >= 0) S.day = d.day;
    if (d.sched === 5 || d.sched === 6) S.sched = d.sched;
    if (typeof d.reserve === 'number' && d.reserve >= 0 && d.reserve <= 40) S.reserve = d.reserve;
    resetN();
    if (typeof d.n === 'number' && d.n >= 1 && d.n <= 30) S.n = d.n;
    renderAll();
  }
  var hot = window.claude && window.claude.hot;
  if (hot && hot.ready) hot.ready(start); else start(hot && hot.data);
})();
