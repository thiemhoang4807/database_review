const { translate, textOperators } = require('./translate.cjs');
const { installFunctions } = require('./functions.cjs');
// Comments and string contents are already masked. Treat quoted names as
// single identifiers, including names with spaces, parentheses or SQL keywords.
function checkExamSyntax(sql) {
  const tokens = sql.replace(
    /\[(?:[^\]]|\]\])*\]|"(?:""|[^"])*"|\x60(?:\x60\x60|[^\x60])*\x60|§\d+§/g,
    ' name ',
  );
  const cte =
    /(?<![\p{L}\p{M}\p{N}_$#@])WITH\s+(?:RECURSIVE\s+)?[\p{L}\p{M}\p{N}_$#@]+(?:\s*\([^()]*\)\s*|\s+)AS\s*(?:(?:NOT\s+)?MATERIALIZED\s*)?\(/iu;
  if (cte.test(tokens))
    throw Error('Bài thi không cho dùng CTE (WITH … AS). Hãy viết truy vấn con trong FROM, JOIN hoặc IN.');
}

// Translate only the SQL Server constructs used by the course, never execute JavaScript from a query.
function normalize(text, db, tables = {}) {
  if (!text.trim() || text.length > 40000) throw Error('Nhập từ 1 đến 40.000 ký tự SQL.');
  const literals = [],
    unicode = new Set();
  let sql = text.replace(/\r\n?/g, '\n').replace(/--[^\n]*|\/\*[\s\S]*?\*\/|N?'(?:''|[^'])*'/gi, (part) => {
    if (!/^N?'/i.test(part)) return ' ';
    if (/^n'/i.test(part)) unicode.add(literals.length);
    const s = part.replace(/^n'/i, "'");
    return '§' + (literals.push(s) - 1) + '§';
  });
  checkExamSyntax(sql);
  function restore(placeholder, n, offset, source) {
    let s = literals[n] || "''";
    const before = source.slice(Math.max(0, offset - 96), offset);
    const after = source.slice(offset + placeholder.length, offset + placeholder.length + 64);
    // Convert compact date literals used as comparison bounds only. String
    // functions and explicit CONVERT styles must receive the original value.
    const dateBound =
      /(?:\bNgay\w*|\b(?:dateadd|datefromparts|eomonth|getdate)\([^()]*\)|\bcq_(?:try_)?convert\('date',[^()]*\))\s*(?:[<>=!]+|(?:NOT\s+)?BETWEEN)\s*$/i.test(
        before,
      ) ||
      /\bBETWEEN\s+§\d+§\s+AND\s*$/i.test(before) ||
      /^\s*[<>=!]+\s*(?:\w+\.)?Ngay\w*/i.test(after);
    if (dateBound)
      s = s
        .replace(/^'((?:19|20)\d\d)(\d\d)(\d\d)'$/, "'$1-$2-$3'")
        .replace(/^'(\d\d)\/(\d\d)\/(\d{4})'$/, "'$3-$2-$1'");
    if (!/(?:[=<>]|\bLIKE|\bIN\s*\([^)]*|\bSET)\s*$/i.test(before)) return s;
    // The 2024 fixtures use Unicode labels as printed in the exam.
    if (db === 'QLPT' || db === 'QLKB') return s;
    // Both spellings are accepted for the known labels from ScriptData.
    s = s.replace(
      /'(Đã xác nhận|Đã thanh toán|Đã hủy|Chưa thanh toán|Chờ xác nhận|Chưa xác nhận|Tiền mặt|Gạo|Chuyển khoản|Khu vui chơi|Ăn uống|Tổ chức|Đang kêu gọi|Kết thúc|Đã đạt mục tiêu|Cá nhân|Đang ở|Giặt ủi)'/giu,
      (v) => v.normalize('NFD').replace(/\p{M}/gu, '').replaceAll('Đ', 'D').replaceAll('đ', 'd'),
    );
    return s;
  }
  sql = sql
    .replace(/\[([a-z0-9_]+)\]/gi, '$1')
    .replace(/\bdbo\s*\./gi, '')
    .replace(new RegExp('^\\s*(?:CREATE\\s+DATABASE|USE)\\s+' + db + '\\s*;?\\s*$', 'gim'), '')
    .replace(/^\s*(?:SET\s+(?:DATEFORMAT\s+(?:YMD|DMY)|NOCOUNT\s+(?:ON|OFF))|GO)\s*;?\s*$/gim, '\n;\n')
    .replace(/\bISNULL\s*\(/gi, 'IFNULL(')
    .replace(/\bCHARINDEX\s*\(/gi, 'cq_charindex(')
    .replace(/\bCOUNT_BIG\s*\(/gi, 'COUNT(')
    .replace(/\bVAR\s*\(/gi, 'variance(')
    .replace(/\bDATALENGTH\s*\(\s*§(\d+)§\s*\)/gi, (_, n) =>
      unicode.has(+n) ? '(2*length(§' + n + '§))' : 'length(§' + n + '§)',
    )
    .replace(/\bCURRENT_TIMESTAMP\b/gi, 'GETDATE()')
    .replace(/\b(MONEY|SMALLDATETIME)\b/gi, (m) => m.toUpperCase())
    .replace(/\b(ALTER\s+TABLE|CREATE\s+TABLE|CREATE\s+(?:OR\s+ALTER\s+)?TRIGGER)\b/gi, ';\n$1')
    .replace(/(?:;\s*){2,}/g, ';\n')
    .trim();
  if (/\b(?:attach|detach|load_extension|pragma|vacuum|sqlite_master|sqlite_schema|reindex)\b/i.test(sql))
    throw Error('Lệnh này nằm ngoài phạm vi luyện tập.');
  if (/^[;\s]*$/.test(sql)) throw Error('Hãy nhập mã SQL cho câu đang làm.');
  return textOperators(translate(sql), tables)
    .replace(/\b(?:N?VARCHAR)\s*\(\s*MAX\s*\)(?!')/gi, 'TEXT')
    .replace(/§(\d+)§/g, restore);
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
function createDb(SQL, src, rows) {
  const db = new SQL.Database();
  try {
    db.run('PRAGMA foreign_keys=ON; PRAGMA temp_store=MEMORY;');
    installFunctions(db);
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
  sql = topSql(sql);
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
