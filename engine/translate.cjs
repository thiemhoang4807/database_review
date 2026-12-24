const { unitName } = require('./dates.cjs');

// Input is already stripped of comments with SQL literals masked by normalize().
// Walk balanced calls, so nested functions and types such as DECIMAL(10,2) work in
// CREATE/ALTER TABLE, SELECT, and the expressions handled by the trigger simulator.
const names = /\b(TRY_CAST|CAST|TRY_CONVERT|CONVERT|DATEPART|DATENAME|DATEADD|DATEDIFF_BIG|DATEDIFF)\s*\(/gi;
function translate(sql, depth = 0) {
  if (depth > 64) throw Error('Quá nhiều hàm lồng nhau.');
  const calls = new RegExp(names);
  let result = '',
    pos = 0,
    match;
  while ((match = calls.exec(sql))) {
    result += sql.slice(pos, match.index);
    const name = match[1].toUpperCase();
    const args = [];
    let start = calls.lastIndex,
      j = start,
      level = 0;
    for (; j < sql.length; j++) {
      if (sql[j] === '(') level++;
      else if (sql[j] === ')') {
        if (level === 0) break;
        level--;
      } else if (!level && sql[j] === ',') {
        args.push(sql.slice(start, j).trim());
        start = j + 1;
      }
    }
    if (j === sql.length) throw Error('Thiếu dấu ) của ' + name + '.');
    args.push(sql.slice(start, j).trim());
    pos = calls.lastIndex = j + 1;
    const inner = (arg) => translate(arg, depth + 1);
    if (name.startsWith('DATE')) {
      const unit = unitName(args.shift());
      result += name + "('" + unit + "'," + args.map(inner).join(',') + ')';
      continue;
    }
    let type, value, style;
    if (name.endsWith('CAST')) {
      const cast = /^([\s\S]+)\s+AS\s+([a-z]\w*(?:\s*\(\s*(?:\d+|max)\s*(?:,\s*\d+\s*)?\))?)$/i.exec(args[0]);
      if (!cast || args.length !== 1) throw Error('Dùng ' + name + '(biểu_thức AS kiểu_dữ_liệu).');
      [, value, type] = cast;
    } else {
      if (args.length < 2 || args.length > 3)
        throw Error('Dùng ' + name + '(kiểu_dữ_liệu, biểu_thức [, mã_định_dạng]).');
      [type, value, style] = args;
    }
    type = type.replace(/\s+/g, '').toLowerCase();
    if (!/^[a-z]\w*(?:\((?:\d+|max)(?:,\d+)?\))?$/.test(type)) throw Error('Kiểu dữ liệu không hợp lệ.');
    const fn = name.startsWith('TRY_') ? 'cq_try_convert' : 'cq_convert';
    result += fn + "('" + type + "'," + inner(value) + (style == null ? '' : ',' + inner(style)) + ')';
  }
  return result + sql.slice(pos);
}
// The same + token means either arithmetic or text concatenation in T-SQL.
// Translate only pairs of known text operands, leaving numeric addition intact.
function textOperators(sql, tables) {
  if (!sql.includes('+')) return sql;
  const strings = new Set(
    Object.values(tables).flatMap((t) =>
      t.columns.filter((c) => /char|text/i.test(c.type)).map((c) => c.name.toLowerCase()),
    ),
  );
  const tokens = [...sql.matchAll(/§\d+§|'[^']*'|\w+|[^\s]/g)];
  const isText = [],
    stack = [],
    out = [];
  let pos = 0;
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i][0].toLowerCase();
    if (t === '(') stack.push(i);
    if (t === ')') {
      const open = stack.pop();
      isText[i] = isText[open - 1];
    } else if (tokens[i + 1]?.[0] === '(') {
      isText[i] =
        /^(?:n?char|left|right|substring|trim|ltrim|rtrim|lower|upper|concat|concat_ws|reverse|replace|replicate|space|stuff|format|datename)$/.test(
          t,
        ) ||
        (t.startsWith('cq_') && t.endsWith('convert') && /^'n?(var)?char/.test(tokens[i + 2]?.[0]));
    } else isText[i] = t[0] === '§' || strings.has(t);
    if (i >= 2 && tokens[i - 1][0] === '+' && isText[i - 2] && isText[i]) {
      const j = tokens[i - 1].index;
      out.push(sql.slice(pos, j), '||');
      pos = j + 1;
    }
  }
  return out.join('') + sql.slice(pos);
}
module.exports = { translate, textOperators };
