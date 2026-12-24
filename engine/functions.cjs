const { installDates } = require('./dates.cjs');
const { convert, format, round } = require('./convert.cjs');
const { patternMatcher } = require('./pattern.cjs');

function lengthArg(n) {
  const value = Math.trunc(n);
  if (!Number.isFinite(value) || value < 0)
    throw Error('Độ dài trong LEFT, RIGHT hoặc SUBSTRING phải là số không âm.');
  return value;
}
function replicate(value, count) {
  const n = Math.trunc(count),
    s = String(value);
  if (!Number.isFinite(n) || n < 0) return null;
  if (!s || !n) return '';
  if (n * s.length > 8000) throw Error('Bản web giới hạn chuỗi lặp ở 8.000 ký tự.');
  return s.repeat(n);
}
function installFunctions(db) {
  // sql.js uses Function.length as SQLite's arity. Register one variadic wrapper
  // (-1) for optional arguments and validate their count before dispatch.
  function add(name, arity, fn, propagateNull = true) {
    const optional = Array.isArray(arity);
    const call = (...args) => {
      try {
        if (optional && !arity.includes(args.length))
          throw Error('Sai số đối số của ' + name.toUpperCase() + '.');
        if (propagateNull && args.includes(null)) return null;
        return fn(...args);
      } catch (e) {
        // sql.js forwards strings, but not Error objects, to sqlite3_result_error.
        throw String(e.message || e);
      }
    };
    Object.defineProperty(call, 'length', { value: optional ? -1 : arity });
    db.create_function(name, call);
  }
  // These functions are available on the connection itself, including rebuilt
  // tables for ALTER TABLE ADD CONSTRAINT and simulated trigger predicates.
  add('left', 2, (v, n) => String(v).slice(0, lengthArg(n)));
  add('right', 2, (v, n) => {
    const k = lengthArg(n);
    return k ? String(v).slice(-k) : '';
  });
  add('substring', 3, (v, start, n) => {
    const first = Math.trunc(start) - 1;
    return String(v).slice(Math.max(first, 0), Math.max(first + lengthArg(n), 0));
  });
  add('len', 1, (v) => String(v).replace(/ +$/, '').length);
  add('upper', 1, (v) => String(v).toUpperCase());
  add('lower', 1, (v) => String(v).toLowerCase());
  add('reverse', 1, (v) => Array.from(String(v)).reverse().join(''));
  add('ascii', 1, (v) => (String(v).length ? String(v).charCodeAt(0) : null));
  add('nchar', 1, (v) => (v >= 0 && v <= 65535 ? String.fromCharCode(v) : null));
  add('space', 1, (n) => replicate(' ', n));
  add('replicate', 2, replicate);
  add(
    'stuff',
    4,
    (input, start, count, replacement) => {
      if (input == null || start == null || count == null) return null;
      const s = String(input),
        i = Math.trunc(start) - 1;
      if (i < 0 || i >= s.length || count < 0) return null;
      return s.slice(0, i) + (replacement ?? '') + s.slice(i + Math.trunc(count));
    },
    false,
  );
  add('cq_charindex', [2, 3], (part, source, offset = 1) => {
    const start = Math.max(0, Math.trunc(offset) - 1);
    return String(source).toLowerCase().indexOf(String(part).toLowerCase(), start) + 1;
  });
  add('datalength', 1, (v) => (typeof v === 'number' ? (Number.isInteger(v) ? 4 : 8) : String(v).length));
  const counts = Array.from({ length: 64 }, (_, i) => i + 1);
  add('choose', counts.slice(1), (i, ...items) => items[Math.trunc(i) - 1] ?? null, false);
  for (const [name, cmp] of [
    ['greatest', 1],
    ['least', -1],
  ]) {
    add(
      name,
      counts,
      (...vs) =>
        vs.reduce((best, value) => {
          if (value == null) return best;
          if (best == null || (cmp > 0 ? value > best : value < best)) return value;
          return best;
        }, null),
      false,
    );
  }
  const find = patternMatcher();
  add('patindex', 2, find);
  add('like', 2, (pattern, value) => +(find(pattern, value) > 0));
  add('ceiling', 1, (v) => Math.ceil(v));
  add('round', [2, 3], round);
  add(
    'isnumeric',
    1,
    (v) => +(v != null && /^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(String(v).trim())),
    false,
  );
  add('cq_convert', [2, 3], convert);
  add('cq_try_convert', [2, 3], (...args) => {
    try {
      return convert(...args);
    } catch {
      return null;
    }
  });
  add('format', [2, 3], format);
  installDates(add);
}
module.exports = { installFunctions };
