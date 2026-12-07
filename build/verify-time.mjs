import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const T = require('../assets/time-core.js');

let checks = 0;
const failures = [];

function eq(actual, expected, label) {
  checks += 1;
  const a = JSON.stringify(actual);
  const b = JSON.stringify(expected);
  if (a !== b) failures.push(`${label}: expected ${b}, got ${a}`);
}

function d(value) {
  const parsed = T.parseDate(value);
  if (!parsed) throw new Error('bad fixture date ' + value);
  return parsed;
}

eq(T.daysBetween(d('2026-12-07'), d('2027-01-01')), 25, 'days across new year');
eq(T.daysBetween(d('2024-02-28'), d('2024-03-01')), 2, 'leap year days');
eq(T.isoWeek(d('2026-12-07')), { year: 2026, week: 50 }, 'ISO week 2026-12-07');
eq(T.isoWeek(d('2021-01-01')), { year: 2020, week: 53 }, 'ISO week year boundary');
eq(T.dayOfYear(d('2026-12-07')), 341, 'day of year 2026-12-07');
eq(T.dayOfYear(d('2024-12-31')), 366, 'day of year leap');
eq(T.diffYMD(d('2000-05-10'), d('2026-12-07')), { sign: 1, years: 26, months: 6, days: 27, totalMonths: 318 }, 'calendar age');
eq(T.diffYMD(d('2026-12-07'), d('2026-11-07')), { sign: -1, years: 0, months: 1, days: 0, totalMonths: 1 }, 'reverse calendar diff');
eq(T.workingDays(d('2026-12-07'), d('2026-12-13')), 5, 'workdays Mon-Sat');
eq(T.addMonths(d('2026-01-31'), 1), { y: 2026, m: 2, d: 28 }, 'clamp end of month');
eq(T.daysInMonth(2024, 2), 29, 'leap February');
eq(T.nextBirthday(d('2000-05-10'), d('2026-12-07')), { date: { y: 2027, m: 5, d: 10 }, days: 154 }, 'next birthday');

const winter = T.wallToUtc(2026, 12, 7, 9, 0, 'Asia/Shanghai');
eq(winter.toISOString(), '2026-12-07T01:00:00.000Z', 'Shanghai wall time to UTC');
eq(T.zonedParts(winter, 'America/New_York'), { y: 2026, m: 12, d: 6, h: 20, mi: 0, s: 0 }, 'New York winter local time');
eq(T.zoneOffsetMinutes(winter, 'Asia/Shanghai'), 480, 'Shanghai offset');
eq(T.zoneOffsetMinutes(winter, 'America/New_York'), -300, 'New York winter offset');

const summer = T.wallToUtc(2026, 7, 1, 9, 0, 'Asia/Shanghai');
eq(summer.toISOString(), '2026-07-01T01:00:00.000Z', 'Shanghai summer wall time');
eq(T.zonedParts(summer, 'America/New_York'), { y: 2026, m: 6, d: 30, h: 21, mi: 0, s: 0 }, 'New York daylight time');
eq(T.zoneOffsetMinutes(summer, 'America/New_York'), -240, 'New York summer offset');

eq(T.formatOffset(480), 'UTC+08:00', 'offset format east');
eq(T.formatOffset(-330), 'UTC-05:30', 'offset format half hour');
eq(T.formatISO({ y: 2026, m: 1, d: 2 }), '2026-01-02', 'ISO date formatting');

console.log(JSON.stringify({ checks, failures: failures.length }, null, 2));
for (const failure of failures) console.error('FAIL ' + failure);
if (failures.length) process.exit(1);
