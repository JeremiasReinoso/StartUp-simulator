/**
 * Game calendar based on integer simulation days (30-day uniform business months
 * for predictable monthly payroll, rent, and accounting cycles).
 */

export const DAYS_PER_MONTH = 30;
export const MONTHS_PER_YEAR = 12;
export const START_YEAR = 2026;

const MONTH_NAMES_SHORT = [
  'Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun',
  'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic',
];

export function getCalendarDate(dayIndex) {
  if (!Number.isInteger(dayIndex) || dayIndex < 0) {
    throw new RangeError(`dayIndex must be a non-negative integer, received: ${dayIndex}`);
  }
  const totalMonths = Math.floor(dayIndex / DAYS_PER_MONTH);
  const dayOfMonth = (dayIndex % DAYS_PER_MONTH) + 1;
  const monthIndex = totalMonths % MONTHS_PER_YEAR;
  const year = START_YEAR + Math.floor(totalMonths / MONTHS_PER_YEAR);

  return {
    dayIndex,
    dayNumber: dayIndex + 1,
    dayOfMonth,
    month: monthIndex + 1,
    monthName: MONTH_NAMES_SHORT[monthIndex],
    year,
    isMonthEnd: dayOfMonth === DAYS_PER_MONTH,
    formatted: `${dayOfMonth} ${MONTH_NAMES_SHORT[monthIndex]} ${year}`,
  };
}

export function advanceDayIndex(dayIndex, days = 1) {
  if (!Number.isInteger(dayIndex) || dayIndex < 0) {
    throw new RangeError('Invalid dayIndex');
  }
  if (!Number.isInteger(days) || days < 0) {
    throw new RangeError('days must be a non-negative integer');
  }
  return dayIndex + days;
}
