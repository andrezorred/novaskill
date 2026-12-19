const assert = require('assert');
const M = require('./model.js');
const aug = M.MONTHS[2], jul = M.MONTHS[1], jun = M.MONTHS[0];

// Августовский день: 48 ч -> 6,86 -> 7 в смену -> 10 при 5/2 -> 12 с резервом 20%
assert.strictEqual(M.workHours(aug.warm), 48);
assert.strictEqual(M.perShift(48), 7);
assert.strictEqual(M.baseStaff(7, 5), 10);
assert.strictEqual(M.baseStaff(7, 6), 9);
assert.strictEqual(M.withReserve(10, 0.2), 12);
assert.strictEqual(M.withReserve(9, 0.2), 11);
// Июнь и июль
assert.strictEqual(M.perShift(M.workHours(jun.warm)), 4);
assert.strictEqual(M.perShift(M.workHours(jul.warm)), 5);
// Запуск
const hl = M.workHours(M.LAUNCH.avg), hp = M.workHours(M.LAUNCH.peak);
assert.strictEqual(M.perShift(hl), 17);
assert.strictEqual(M.perShift(hp), 27);
assert.strictEqual(M.baseStaff(17, 5), 24);
assert.strictEqual(M.baseStaff(27, 5), 38);
// Статусы на 7 менеджерах в августе: 98% -> баланс; 6 -> дефицит; 9 -> резерв
assert.strictEqual(M.status(M.load(48, 7)), 'balance');
assert.strictEqual(M.status(M.load(48, 6)), 'deficit');
assert.strictEqual(M.status(M.load(48, 9)), 'reserve');
assert.strictEqual(M.status(M.load(48, 8)), 'balance');
// Рост и соотношения
assert.strictEqual(M.pct(127, 92), 38);
assert.strictEqual(M.pct(176, 127), 39);
assert.strictEqual(Math.round(176 / 18 * 10) / 10, 9.8);
assert.strictEqual(Math.round(43 / 7 * 10) / 10, 6.1);
assert.strictEqual(Math.round(M.eveningConcurrent(48) * 10) / 10, 7.7);
console.log('OK', {
  evening: M.eveningConcurrent(48), launchH: hl, peakH: hp,
  sep: Math.ceil(176 * 1.386 / 176 * 48 / 7)
});
