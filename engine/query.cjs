// Translate only the SQL Server constructs used by the course, never execute JavaScript from a query.
function normalize(text, db) {
  if (!text.trim() || text.length > 40000) throw Error('Nhập từ 1 đến 40.000 ký tự SQL.');
  const literals = [];
  let sql = text.replace(/\r/g, '').replace(/--[^\n]*|\/\*[\s\S]*?\*\/|N?'(?:''|[^'])*'/gi, (part) => {
    if (!/^N?'/i.test(part)) return ' ';
    let s = part.replace(/^n'/i, "'");
    // Both spellings are accepted for the known labels from ScriptData.
    s = s.replace(
      /'(Đã xác nhận|Đã thanh toán|Đã hủy|Chưa thanh toán|Chờ xác nhận|Chưa xác nhận|Tiền mặt|Gạo|Chuyển khoản|Khu vui chơi|Ăn uống|Tổ chức|Đang kêu gọi|Kết thúc|Đã đạt mục tiêu|Cá nhân|Đang ở|Giặt ủi)'/giu,
      (v) => v.normalize('NFD').replace(/\p{M}/gu, '').replaceAll('Đ', 'D').replaceAll('đ', 'd'),
    );
    s = s
      .replace(/^'((?:19|20)\d\d)(\d\d)(\d\d)'$/, "'$1-$2-$3'")
      .replace(/^'(\d\d)\/(\d\d)\/(\d{4})'$/, "'$3-$2-$1'");
    return '§' + (literals.push(s) - 1) + '§';
  });
  sql = sql
    .replace(/\[([a-z0-9_]+)\]/gi, '$1')
    .replace(/\bdbo\s*\./gi, '')
    .replace(new RegExp('^\\s*(?:CREATE\\s+DATABASE|USE)\\s+' + db + '\\s*;?\\s*$', 'gim'), '')
    .replace(/^\s*(?:SET\s+(?:DATEFORMAT\s+(?:YMD|DMY)|NOCOUNT\s+(?:ON|OFF))|GO)\s*;?\s*$/gim, '\n;\n')
    .replace(/\bISNULL\s*\(/gi, 'IFNULL(')
    .replace(/\bGETDATE\s*\(\s*\)/gi, "datetime('now')")
    .replace(
      /\bDATEPART\s*\(\s*(QUARTER|QQ|Q|YEAR|YYYY|YY|MM|MONTH|DAY|DD)\s*,/gi,
      (_, unit) =>
        (({ QQ: 'quarter', Q: 'quarter', YY: 'year', YYYY: 'year', MM: 'month', DD: 'day' })[
          unit.toUpperCase()
        ] || unit) + '(',
    )
    .replace(/\bCONVERT\s*\(\s*(?:DATE|DATETIME|SMALLDATETIME)\s*,\s*([\w.]+)\s*\)/gi, 'date($1)')
    .replace(/\bCAST\s*\(\s*([\w.]+)\s+AS\s+DATE\s*\)/gi, 'date($1)')
    .replace(/\b(?:N?VARCHAR)\s*\(\s*MAX\s*\)/gi, 'TEXT')
    .replace(/\b(MONEY|SMALLDATETIME)\b/gi, (m) => m.toUpperCase())
    .replace(/\b(ALTER\s+TABLE|CREATE\s+TABLE|CREATE\s+(?:OR\s+ALTER\s+)?TRIGGER)\b/gi, ';\n$1')
    .replace(/(?:;\s*){2,}/g, ';\n')
    .trim();
  if (/\b(?:attach|detach|load_extension|pragma|vacuum|sqlite_master|sqlite_schema|reindex)\b/i.test(sql))
    throw Error('Lệnh này nằm ngoài phạm vi luyện tập.');
  if (/^[;\s]*$/.test(sql)) throw Error('Hãy nhập mã SQL cho câu đang làm.');
  return sql.replace(/§(\d+)§/g, (_, n) => literals[n] || "''");
}
function mask(s) {
  return s.replace(/'(?:''|[^'])*'|"(?:""|[^"])*"/g, (t) => '~'.repeat(t.length));
}
function pieces(s) {
  const m = mask(s);
  let start = 0,
    depth = 0,
    parts = [];
  for (let i = 0; i < m.length; i++) {
    const c = m[i];
    if (c === '(') depth++;
    if (c === ')') depth--;
    if (c === ',' && depth === 0) {
      parts.push(s.slice(start, i).trim());
      start = i + 1;
    }
  }
  parts.push(s.slice(start).trim());
  return parts;
}
// Resolve inner TOP expressions first. RANK preserves every tie on the requested sort key.
function topSql(sql) {
  for (let iteration = 0; iteration < 40; iteration++) {
    const hidden = mask(sql);
    const matches = [
      ...hidden.matchAll(/\bSELECT\s+(DISTINCT\s+)?TOP\s*(?:\(\s*(\d+)\s*\)|(\d+))\s*(WITH\s+TIES\b)?\s*/gi),
    ];
    if (!matches.length) return sql;
    const t = matches.at(-1),
      start = t.index + t[0].length,
      limit = Number(t[2] || t[3]);
    let stop = hidden.length,
      depth = 0,
      from = -1,
      order = -1;
    for (let j = start; j < hidden.length; j++) {
      if (hidden[j] === '(') depth++;
      else if (hidden[j] === ')') depth--;
      if (depth < 0 || (depth === 0 && hidden[j] === ';')) {
        stop = j;
        break;
      }
      if (depth === 0 && (j === start || /\s/.test(hidden[j - 1]))) {
        if (/^from\b/i.test(hidden.slice(j)) && from < 0) from = j;
        if (/^order\s+by\b/i.test(hidden.slice(j))) order = j;
      }
    }
    let out = 'SELECT ' + (t[1] || '') + sql.slice(start, stop).trim() + ' LIMIT ' + limit;
    if (t[4]) {
      if (order < 0 || from < 0) throw Error('TOP WITH TIES cần có FROM và ORDER BY.');
      const cols = pieces(sql.slice(start, from));
      const names = [],
        aliases = [];
      cols.forEach((c) => {
        const found = /^(.*?)(?:\s+AS\s+|\s+)([\w]+)$/i.exec(c);
        const name = found?.[2] || c.split('.').at(-1).trim();
        if (!/^[\w]+$/.test(name)) throw Error('Hãy đặt bí danh AS cho biểu thức trong TOP WITH TIES.');
        names.push('"' + name + '"');
        if (found) aliases.push([name, found[1]]);
      });
      let ordering = sql.slice(order, stop).trim();
      for (const [name, value] of aliases)
        ordering = ordering.replace(new RegExp('(?<![.\\w])' + name + '\\b', 'gi'), () => value);
      out =
        'SELECT ' +
        (t[1] || '') +
        names.join(',') +
        ' FROM (SELECT ' +
        cols.join(',') +
        ',RANK() OVER (' +
        ordering +
        ') AS __cq_rank ' +
        sql.slice(from, order) +
        ') AS __cq_top WHERE __cq_rank<=' +
        limit +
        ' ORDER BY __cq_rank';
    }
    sql = sql.slice(0, t.index) + out + sql.slice(stop);
  }
  throw Error('Quá nhiều lệnh TOP lồng nhau.');
}
function sqlDate(v, n) {
  if (v == null) return null;
  const d = new Date(v);
  return isNaN(+d)
    ? null
    : [d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate(), Math.floor(d.getUTCMonth() / 3) + 1][n];
}
function createDb(SQL, src, rows) {
  const db = new SQL.Database();
  try {
    db.run('PRAGMA foreign_keys=ON; PRAGMA temp_store=MEMORY;');
    ['year', 'month', 'day', 'quarter'].forEach((name, n) => db.create_function(name, (v) => sqlDate(v, n)));
    db.create_function('len', (v) => (v == null ? null : String(v).trimEnd().length));
    db.create_function('concat', (...a) => a.join(''));
    db.create_function('leftstr', (s, n) => s?.slice(0, n) ?? null);
    db.create_function('rightstr', (s, n) => s?.slice(-n) ?? null);
    if (src) db.run(src.ddl);
    if (rows) {
      db.run('BEGIN');
      for (const [table, records] of Object.entries(rows)) {
        const st = db.prepare(
          'INSERT INTO ' + table + ' VALUES (' + records[0].map(() => '?').join(',') + ')',
        );
        try {
          for (const r of records) st.run(r);
        } finally {
          st.free();
        }
      }
      db.run('COMMIT');
    }
    return db;
  } catch (err) {
    db.close();
    throw err;
  }
}
function runs(db, sql) {
  const sets = [];
  let affected = 0;
  sql = topSql(sql).replace(/\b(left|right)\s*\(/gi, '$1str(');
  for (const s of db.iterateStatements(sql)) {
    const columns = s.getColumnNames();
    if (columns.length > 60 || sets.length > 7) throw Error('Tối đa 8 bảng kết quả và 60 cột.');
    const rows = [];
    let more = false;
    while (s.step()) {
      if (rows.length >= 300) {
        more = true;
        break;
      }
      rows.push(
        s
          .get()
          .map((v) => (typeof v === 'string' ? v.slice(0, 2048) : v instanceof Uint8Array ? '[BLOB]' : v)),
      );
    }
    if (columns.length) sets.push({ columns, rows, more });
    else if (/^\s*(insert|delete|update|replace)/i.test(s.getSQL())) affected += db.getRowsModified();
  }
  return { sets, affected };
}
function compare(actual, expected, sorted) {
  if (actual.length !== 1) return 'Cần trả về đúng một bảng kết quả.';
  const a = actual[0];
  if (JSON.stringify(a.columns) !== JSON.stringify(expected.columns))
    return 'Kiểm tra tên, chữ hoa, chữ thường và thứ tự cột.';
  const key = (rows) => JSON.stringify(rows.map((r) => JSON.stringify(r)).sort());
  if (a.more || key(a.rows) !== key(expected.rows))
    return 'Giá trị hoặc số lần xuất hiện của các dòng chưa khớp.';
  if (sorted && a.rows.some((r, i) => r.at(-1) !== expected.rows[i].at(-1)))
    return 'Kiểm tra thứ tự sắp xếp của cột thống kê.';
  return '';
}
module.exports = { normalize, mask, pieces, topSql, createDb, runs, compare };
