const { parseDate, iso, months, weekdays } = require('./dates.cjs');

function round(n, places, truncate = 0) {
  const x = Number(n);
  if (!Number.isFinite(x)) throw Error('Giá trị không phải số.');
  const digits = Math.trunc(places);
  if (digits > 15) return x;
  if (digits < -308) return 0;
  const [mantissa, exp = '0'] = String(Math.abs(x)).split('e');
  const scaled = Number(mantissa + 'e' + (Number(exp) + digits));
  if (!Number.isFinite(scaled)) return x;
  const integer = truncate ? Math.trunc(scaled) : Math.round(scaled);
  return (Math.sign(x) * integer) / 10 ** digits;
}
function styleText(v, style) {
  const stamp = iso(parseDate(v), true);
  const [date, time] = stamp.split(' ');
  const [y, m, d] = date.split('-');
  const hms = time.slice(0, 8);
  const full = hms + '.' + (time.split('.')[1] || '000');
  switch (+style) {
    case 101:
      return m + '/' + d + '/' + y;
    case 102:
      return y + '.' + m + '.' + d;
    case 103:
      return d + '/' + m + '/' + y;
    case 104:
      return d + '.' + m + '.' + y;
    case 105:
      return d + '-' + m + '-' + y;
    case 108:
      return hms;
    case 110:
      return m + '-' + d + '-' + y;
    case 111:
      return y + '/' + m + '/' + d;
    case 112:
      return y + m + d;
    case 114:
      return full.replace('.', ':');
    case 23:
      return date;
    case 20:
    case 120:
      return date + ' ' + hms;
    case 21:
    case 121:
      return date + ' ' + full;
    case 126:
      return date + 'T' + time;
    default:
      throw Error('Bản web chưa hỗ trợ mã CONVERT ' + style + '.');
  }
}
const intBounds = {
  tinyint: [0, 255],
  smallint: [-32768, 32767],
  int: [-2147483648, 2147483647],
  bigint: [Number.MIN_SAFE_INTEGER, Number.MAX_SAFE_INTEGER],
};
function convert(type, v, style) {
  const [, base, precision, scale] = /^(\w+)(?:\((max|\d+)(?:,(\d+))?\))?$/.exec(type);
  if (['varchar', 'char', 'nvarchar', 'nchar', 'text', 'ntext'].includes(base)) {
    const s = style == null || +style === 0 ? String(v) : styleText(v, style);
    if (precision === 'max' || base.endsWith('text')) return s;
    const length = Number(precision || 30);
    if (length > 8000 || length < 1) throw Error('Độ dài kiểu chuỗi không hợp lệ.');
    return base.includes('var') ? s.slice(0, length) : s.slice(0, length).padEnd(length);
  }
  if (['date', 'datetime', 'datetime2', 'smalldatetime', 'time'].includes(base)) {
    const date = parseDate(v, Number(style));
    if (base === 'smalldatetime') date.setTime(Math.round(+date / 60000) * 60000);
    const s = iso(date, base !== 'date');
    return base === 'time' ? s.split(' ')[1] : s;
  }
  if (base === 'bit' && /^(true|false)$/i.test(v)) return +/^true$/i.test(v);
  const num = Number(v);
  if (!Number.isFinite(num)) throw Error('Không thể chuyển giá trị thành ' + type + '.');
  const key = base === 'integer' ? 'int' : base;
  if (Object.hasOwn(intBounds, key)) {
    if (typeof v === 'string' && !/^(?:[+-]?\d+)?$/.test(v.trim()))
      throw Error('Chuỗi không phải số nguyên.');
    const integer = Math.trunc(num);
    if (integer < intBounds[key][0] || integer > intBounds[key][1])
      throw Error('Giá trị vượt phạm vi ' + key + '.');
    return integer;
  }
  if (base === 'bit') return +(num !== 0);
  if (base === 'float' || base === 'real') return num;
  if (base === 'money' || base === 'smallmoney') return round(num, 4);
  if (['numeric', 'decimal', 'dec'].includes(base)) {
    const p = Number(precision || 18),
      s = Number(scale || 0);
    if (p < 1 || p > 38 || s > p) throw Error('Độ chính xác DECIMAL không hợp lệ.');
    const result = round(num, s);
    if (Math.abs(result) >= 10 ** (p - s)) throw Error('Giá trị vượt phạm vi ' + type + '.');
    return result;
  }
  throw Error('Bản web chưa hỗ trợ kiểu ' + type + '.');
}
function format(v, pattern, culture = 'en-US') {
  const fmt = String(pattern);
  const number = /^([nNfFdDpP])(\d{0,2})$/.exec(fmt);
  if (number) {
    const kind = number[1].toLowerCase(),
      digits = Number(number[2] || (kind === 'd' ? 1 : 2));
    if (kind === 'd') return String(Math.trunc(v)).padStart(digits, '0');
    if (digits > 20) throw Error('Số chữ số thập phân quá lớn.');
    return new Intl.NumberFormat(culture, {
      style: kind === 'p' ? 'percent' : 'decimal',
      useGrouping: kind !== 'f',
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
    }).format(Number(v));
  }
  const date = parseDate(v);
  const [y, m, d, h, min, s] = iso(date, true).split(/[- :.]/);
  const fields = {
    yyyy: y,
    yy: y.slice(2),
    MM: m,
    M: +m,
    dd: d,
    d: +d,
    HH: h,
    H: +h,
    mm: min,
    m: +min,
    ss: s,
    s: +s,
    MMMM: months[+m - 1],
    dddd: weekdays[date.getUTCDay()],
  };
  return fmt.replace(/yyyy|yy|MMMM|MM?|dddd|dd?|HH?|mm?|ss?/g, (token) => fields[token]);
}
module.exports = { convert, format, round };
