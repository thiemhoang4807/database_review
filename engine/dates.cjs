// Course columns contain calendar dates. Use UTC arithmetic so the browser's time zone
// and daylight saving transitions cannot shift a stored day. DATEFIRST=7, us_english.
const DAY = 86400000;
const epoch1900 = Date.UTC(1900, 0, 1);
const months = 'January February March April May June July August September October November December'.split(
  ' ',
);
const weekdays = 'Sunday Monday Tuesday Wednesday Thursday Friday Saturday'.split(' ');
const units = new Map();
for (const row of [
  'year yy yyyy',
  'quarter qq q',
  'month mm m',
  'day dd d',
  'dayofyear dy y',
  'week wk ww',
  'weekday dw w',
  'hour hh',
  'minute mi n',
  'second ss s',
  'millisecond ms',
  'iso_week isowk isoww',
]) {
  const names = row.split(' ');
  names.forEach((name) => units.set(name, names[0]));
}
const scales = {
  day: DAY,
  dayofyear: DAY,
  weekday: DAY,
  week: DAY * 7,
  hour: 3600000,
  minute: 60000,
  second: 1000,
  millisecond: 1,
};
function unitName(key) {
  const u = units.get(String(key).toLowerCase());
  if (!u) throw Error('Đơn vị thời gian chưa hỗ trợ: ' + key);
  return u;
}
function makeDate(y, m, d) {
  const date = new Date(0);
  date.setUTCFullYear(+y, +m - 1, +d);
  if (!(y >= 1 && y <= 9999 && m >= 1 && m <= 12 && d >= 1 && date.getUTCMonth() === m - 1))
    throw Error('Ngày không hợp lệ.');
  return date;
}
function parseDate(input, style) {
  if (typeof input === 'number') {
    const date = new Date(epoch1900 + input * DAY);
    if (!Number.isFinite(+date)) throw Error('Ngày ngoài phạm vi.');
    return date;
  }
  let s = String(input).trim();
  if (!s) return new Date(epoch1900);
  if (/^\d{1,2}:/.test(s)) s = '1900-01-01 ' + s;
  const match = /^(\d{4})[-\/]?(\d\d?)[-\/]?(\d\d?)(.*)$/.exec(s);
  const local = /^(\d\d?)[.\/-](\d\d?)[.\/-](\d{4})(.*)$/.exec(s);
  let date, tail;
  if (match) {
    date = makeDate(match[1], match[2], match[3]);
    tail = match[4];
  } else if (local) {
    const mdy = style === 101 || style === 110;
    date = makeDate(local[3], local[mdy ? 1 : 2], local[mdy ? 2 : 1]);
    tail = local[4];
  } else throw Error('Ngày không hợp lệ. Hãy dùng YYYY-MM-DD.');
  if (tail) {
    const t = /^[ T](\d\d?):(\d\d)(?::(\d\d)(?:\.(\d{1,7}))?)?Z?$/i.exec(tail);
    if (!t || +t[1] > 23 || +t[2] > 59 || +t[3] > 59) throw Error('Giờ không hợp lệ.');
    date.setUTCHours(+t[1], +t[2], +(t[3] || 0), +(t[4] || '').padEnd(3, '0').slice(0, 3));
  }
  return date;
}
function iso(date, time = false) {
  if (!(date.getUTCFullYear() >= 1 && date.getUTCFullYear() <= 9999)) throw Error('Ngày ngoài phạm vi.');
  return date
    .toISOString()
    .slice(0, time ? (date.getUTCMilliseconds() ? 23 : 19) : 10)
    .replace('T', ' ');
}
function part(unit, input, asName = false) {
  const date = parseDate(input),
    year = date.getUTCFullYear(),
    month = date.getUTCMonth();
  const u = unitName(unit);
  const first = makeDate(year, 1, 1);
  let value;
  switch (u) {
    case 'year':
      value = year;
      break;
    case 'month':
      value = asName ? months[month] : month + 1;
      break;
    case 'quarter':
      value = 1 + Math.floor(month / 3);
      break;
    case 'day':
      value = date.getUTCDate();
      break;
    case 'dayofyear':
      value = 1 + Math.floor((date - first) / DAY);
      break;
    case 'weekday':
      value = asName ? weekdays[date.getUTCDay()] : date.getUTCDay() + 1;
      break;
    case 'week':
      value = 1 + Math.floor(((date - first) / DAY + first.getUTCDay()) / 7);
      break;
    case 'iso_week': {
      const thursday = new Date(+date + (4 - (date.getUTCDay() || 7)) * DAY);
      value = 1 + Math.floor((thursday - makeDate(thursday.getUTCFullYear(), 1, 1)) / (7 * DAY));
      break;
    }
    case 'hour':
      value = date.getUTCHours();
      break;
    case 'minute':
      value = date.getUTCMinutes();
      break;
    case 'second':
      value = date.getUTCSeconds();
      break;
    case 'millisecond':
      value = date.getUTCMilliseconds();
      break;
  }
  return asName ? String(value) : value;
}
function dateDiff(unit, start, end) {
  const u = unitName(unit);
  function bucket(d) {
    const y = d.getUTCFullYear(),
      m = d.getUTCMonth();
    if (u === 'year') return y;
    if (u === 'month') return y * 12 + m;
    if (u === 'quarter') return y * 4 + Math.floor(m / 3);
    // 1970-01-01 was Thursday. Shift the origin to the preceding Sunday.
    if (u === 'week') return Math.floor((+d + 4 * DAY) / (7 * DAY));
    if (!scales[u]) throw Error('DATEDIFF không hỗ trợ ' + unit);
    return Math.floor(+d / scales[u]);
  }
  return bucket(parseDate(end)) - bucket(parseDate(start));
}
function shiftMonths(d, n) {
  const day = d.getUTCDate();
  d.setUTCMonth(d.getUTCMonth() + n + 1, 0);
  d.setUTCDate(Math.min(day, d.getUTCDate()));
}
function dateAdd(unit, amount, input) {
  const u = unitName(unit),
    date = parseDate(input),
    n = Math.trunc(amount);
  const factor = { year: 12, quarter: 3, month: 1 }[u];
  if (factor) shiftMonths(date, n * factor);
  else if (scales[u]) date.setTime(+date + n * scales[u]);
  else throw Error('DATEADD không hỗ trợ ' + unit);
  return iso(date, String(input).includes(':') || scales[u] < DAY);
}
function installDates(add) {
  for (const key of ['year', 'month', 'day', 'quarter']) add(key, 1, (value) => part(key, value));
  add('datepart', 2, part);
  add('datename', 2, (unit, date) => part(unit, date, true));
  add('dateadd', 3, dateAdd);
  add('datediff', 3, dateDiff);
  add('datediff_big', 3, dateDiff);
  add('datefromparts', 3, (y, m, d) => iso(makeDate(y, m, d)));
  add('eomonth', [1, 2], (input, amount = 0) => {
    const date = parseDate(input);
    date.setUTCMonth(date.getUTCMonth() + Math.trunc(amount) + 1, 0);
    return iso(date);
  });
  add(
    'isdate',
    1,
    (v) => {
      if (v == null) return 0;
      try {
        return +(parseDate(v).getUTCFullYear() >= 1753);
      } catch {
        return 0;
      }
    },
    false,
  );
  const now = new Date();
  const local = new Date(+now - now.getTimezoneOffset() * 60000);
  for (const name of ['getdate', 'sysdatetime']) add(name, 0, () => iso(local, true));
  for (const name of ['getutcdate', 'sysutcdatetime']) add(name, 0, () => iso(now, true));
}
module.exports = { installDates, parseDate, iso, unitName, months, weekdays };
