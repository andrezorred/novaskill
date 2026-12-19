/* Модель расчётов NovaSkill. Чистые функции без DOM, чтобы их можно было проверить в Node. */
(function (root) {
  var MONTHS = [
    { id: 'jun', name: 'Июнь', warm: 92, hot: 9 },
    { id: 'jul', name: 'Июль', warm: 127, hot: 14 },
    { id: 'aug', name: 'Август', warm: 176, hot: 18 }
  ];
  var LAUNCH = { avg: 420, peak: 690, hotPeak: 86 };
  // Допущения задания: 48 ч работы в день при августовском потоке, 7 полезных часов на менеджера в смену
  var REF = { warm: 176, hours: 48, useful: 7 };
  var EVENING = { share: 0.64, hours: 4 };
  var FUNNELS = {
    warm: { label: 'Тёплые контакты', steps: [64, 18, 7] },
    hot: { label: 'Горячие заявки', steps: [82, 61, 43] }
  };
  var EPS = 1e-9;

  function workHours(warm) { return REF.hours * warm / REF.warm; }
  function perShift(hours) { return Math.ceil(hours / REF.useful - EPS); }
  function baseStaff(perShiftN, shiftsPerWeek) { return Math.ceil(perShiftN * 7 / shiftsPerWeek - EPS); }
  function withReserve(base, reserve) { return Math.ceil(base * (1 + reserve) - EPS); }
  function load(hours, n) { return hours / (n * REF.useful); }
  function status(l) { return l > 1 ? 'deficit' : (l >= 0.85 ? 'balance' : 'reserve'); }
  function pct(a, b) { return Math.round((a / b - 1) * 100); }
  function eveningConcurrent(hours) { return hours * EVENING.share / EVENING.hours; }
  function scenarioWarm(day, month) {
    return day === 'launch' ? LAUNCH.avg : (day === 'peak' ? LAUNCH.peak : month.warm);
  }

  var api = {
    MONTHS: MONTHS, LAUNCH: LAUNCH, REF: REF, EVENING: EVENING, FUNNELS: FUNNELS,
    workHours: workHours, perShift: perShift, baseStaff: baseStaff, withReserve: withReserve,
    load: load, status: status, pct: pct, eveningConcurrent: eveningConcurrent, scenarioWarm: scenarioWarm
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Model = api;
})(typeof window !== 'undefined' ? window : this);
