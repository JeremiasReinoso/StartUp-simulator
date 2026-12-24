import test from 'node:test';
import assert from 'node:assert/strict';
import { advanceDayIndex, getCalendarDate } from '../src/engine/simulation/calendar.js';

test('Calendar starts at 1 Ene 2026 (day 1) and advances consistently', () => {
  const day0 = getCalendarDate(0);
  assert.equal(day0.dayNumber, 1);
  assert.equal(day0.formatted, '1 Ene 2026');
  assert.equal(day0.isMonthEnd, false);

  const day29 = getCalendarDate(advanceDayIndex(0, 29));
  assert.equal(day29.dayOfMonth, 30);
  assert.equal(day29.isMonthEnd, true);
  assert.equal(day29.formatted, '30 Ene 2026');

  const day30 = getCalendarDate(advanceDayIndex(day29.dayIndex, 1));
  assert.equal(day30.dayOfMonth, 1);
  assert.equal(day30.month, 2);
  assert.equal(day30.formatted, '1 Feb 2026');
});
