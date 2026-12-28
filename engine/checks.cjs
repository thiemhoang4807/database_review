const { mask, pieces, runs } = require('./query.cjs');
const same = (a, b) => String(a || '').toLowerCase() === String(b || '').toLowerCase();
const safeName = (name) => '"' + name.replaceAll('"', '""') + '"';
function rows(db, sql) {
  return db.exec(sql)[0]?.values || [];
}
function inspect(db) {
  const tables = Object.create(null);
  for (const [name, def] of rows(
    db,
    "SELECT name,sql FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'",
  )) {
    const fk = rows(db, 'pragma foreign_key_list(' + safeName(name) + ')');
    const cols = rows(db, 'pragma table_info(' + safeName(name) + ')').map(
      ([, column, kind, required, , pk]) => {
        const f = fk.find((row) => same(row[3], column));
        return {
          name: column,
          type: kind.toLowerCase().replace(/\s/g, ''),
          pk: !!pk,
          fk: f?.[2],
          ref: f?.[4],
          nullable: !required,
        };
      },
    );
    const objects = [{ name, body: def, kind: 'CREATE_TABLE' }];
    for (const part of pieces(def.slice(def.indexOf('(') + 1, def.lastIndexOf(')')))) {
      const kind = part.match(/\b(PRIMARY KEY|FOREIGN KEY|CHECK|UNIQUE|REFERENCES)\b/i)?.[1];
      if (kind)
        objects.push({
          name: part.match(/CONSTRAINT\s+(\w+)/i)?.[1] || kind,
          body: part,
          kind: kind.toUpperCase(),
        });
    }
    tables[name] = { columns: cols, objects };
  }
  return tables;
}
function checkSchema(ref, actual) {
  const issues = [];
  for (const [t, s] of Object.entries(ref)) {
    const found = Object.keys(actual).find((k) => same(k, t));
    if (!found) {
      issues.push('Thiếu bảng ' + t);
      continue;
    }
    const cols = actual[found].columns;
    for (const c of s.columns) {
      const a = cols.find((k) => same(k.name, c.name)),
        n = t + '.' + c.name;
      if (!a) issues.push('Thiếu ' + n);
      else if (!same(a.type, c.type)) issues.push(n + ' cần kiểu ' + c.type);
      else if (a.pk !== c.pk) issues.push('Kiểm tra khóa chính tại ' + n);
      else if (!same(a.fk, c.fk) || (a.fk && a.ref && !same(a.ref, c.name)))
        issues.push('Kiểm tra khóa ngoại tại ' + n);
    }
    if (cols.length > s.columns.length) issues.push('Có cột thừa trong ' + t);
  }
  if (Object.keys(actual).length > Object.keys(ref).length) issues.push('Có bảng thừa.');
  return issues.slice(0, 6).join(' · ');
}
// SQLite has no ALTER TABLE ADD CONSTRAINT. Rebuild the empty table before testing the constraint.
function applyDdl(db, sql) {
  const sets = [];
  let affected = 0;
  for (const line of sql
    .split(/;(?=(?:[^']*'[^']*')*[^']*$)/)
    .map((x) => x.trim())
    .filter(Boolean)) {
    const alter = /^ALTER\s+TABLE\s+(\w+)\s+(?:WITH\s+CHECK\s+)?(ADD|ALTER\s+COLUMN)\s+([\s\S]*)/i.exec(line);
    if (!alter) {
      const r = runs(db, line);
      sets.push(...r.sets);
      affected += r.affected;
      continue;
    }
    const [, t, action, addition] = alter;
    const def = rows(
      db,
      "SELECT sql FROM sqlite_master WHERE type='table' AND name='" + t + "' COLLATE NOCASE",
    )[0]?.[0];
    if (!def) throw Error('Chưa có bảng ' + t);
    if (rows(db, 'SELECT 1 FROM ' + t + ' LIMIT 1').length)
      throw Error('Chỉ hỗ trợ thay đổi ràng buộc trên bảng trống.');
    const parts = pieces(def.slice(def.indexOf('(') + 1, def.lastIndexOf(')')));
    if (same(action, 'ADD')) parts.push(addition);
    else {
      const col = addition.trim().split(/\s+/)[0];
      const i = parts.findIndex((p) => same(p.split(/\s+/)[0], col));
      if (i < 0) throw Error('Không có cột ' + col);
      parts[i] = addition;
    }
    db.run('DROP TABLE ' + t);
    db.run('CREATE TABLE ' + t + ' (' + parts.join(',') + ')');
  }
  return { sets, affected };
}
function checkRule(db, checks) {
  for (const [statement, ok, val] of checks) {
    let accepted = true;
    try {
      let insert = statement.replace(/N?'(?:''|[^'])*'/gi, (s) => s.replace(/^N/i, ''));
      // Match the ISO dates returned by DATEADD and the course tables. Do not
      // reinterpret numeric-looking phone numbers in unrelated constraints.
      if (/\bNgayBatDau\s*,\s*NgayKetThuc\b/i.test(insert))
        insert = insert.replace(/'(\d{4})(\d{2})(\d{2})'/g, "'$1-$2-$3'");
      db.run(insert);
    } catch (err) {
      if (!/(CHECK|NOT NULL) constraint failed/i.test(err.message)) throw err;
      accepted = false;
    }
    if (accepted !== ok) return (ok ? 'Đã chặn giá trị hợp lệ ' : 'Chưa chặn giá trị sai ') + val;
  }
  return '';
}
function triggerBody(sql) {
  const trigger =
    /^\s*;?\s*CREATE\s+(?:OR\s+ALTER\s+)?TRIGGER\s+(\w+)\s+ON\s+(\w+)\s+(?:AFTER|FOR)\s+((?:INSERT|UPDATE|DELETE)(?:\s*,\s*(?:INSERT|UPDATE|DELETE))*)\s+AS\b([\s\S]+)$/i.exec(
      sql,
    );
  if (!trigger)
    throw Error('Bản web hỗ trợ CREATE TRIGGER … ON … AFTER hoặc FOR … AS. Chạy riêng định nghĩa trigger.');
  let [, name, table, events, body] = trigger;
  body = body
    .trim()
    .replace(/^BEGIN\b/i, '')
    .replace(/;\s*END\s*;?\s*$/i, '')
    .replace(/^[\s;]+|[\s;]+$/g, '');
  return { name, table, events: events.toUpperCase(), body };
}
// Reproduce the AFTER state, including a multi-row batch and an untouched bill.
function checkAmounts(db, detail, body, event, lineAmount) {
  const clinic = detail === 'CHITIETDT';
  const header = clinic ? 'DONTHUOC' : 'PHIEUTINHTIEN';
  const id = clinic ? 'MaDT' : 'MaPTT';
  const item = clinic ? 'MaThuoc' : 'MaDV';
  const total = clinic ? 'TriGiaDT' : 'SoTienDichVu';
  const target = lineAmount ? detail : header;
  // SQL Server allows UPDATE alias SET ... FROM table alias JOIN ... ON ...
  // SQLite writes the target alias after UPDATE and moves the first ON to WHERE.
  let update = body.replace(/\b(SET\s+)\w+\./i, '$1');
  const join =
    /^UPDATE\s+(\w+)\s+SET\s+([\s\S]+?)\s+FROM\s+(\w+)\s+(?:AS\s+)?\1\s+(?:INNER\s+)?JOIN\s+(.+?)\s+ON\s+([\s\S]+)$/i.exec(
      update,
    );
  if (join) {
    const [, alias, set, table, from, tail] = join;
    const [on, ...extra] = tail.split(/\s+(?=(?:INNER\s+)?JOIN\b|WHERE\b)/i);
    const where = extra.at(-1)?.match(/^WHERE\s+([\s\S]+)/i);
    if (where) extra.pop();
    update =
      'UPDATE ' +
      table +
      ' AS ' +
      alias +
      ' SET ' +
      set +
      ' FROM ' +
      [from, ...extra].join(' ') +
      ' WHERE (' +
      on +
      ')' +
      (where ? ' AND (' + where[1] + ')' : '');
  }
  if (!same(/^UPDATE\s+(\w+)\b/i.exec(update)?.[1], target) || update.includes(';'))
    throw Error('Bản web mô phỏng một lệnh UPDATE trên ' + target + ' trong thân trigger.');
  db.run('CREATE TEMP TABLE inserted AS SELECT * FROM ' + detail + ' WHERE 0');
  db.run('CREATE TEMP TABLE deleted AS SELECT * FROM ' + detail + ' WHERE 0');
  if (clinic) db.run("INSERT INTO THUOC(MaThuoc,DonGia) VALUES ('A',3000),('B',7000),('C',5000)");
  else db.run("INSERT INTO DICHVU(MaDV,DonGia) VALUES ('A',3000),('B',7000),('C',5000)");
  db.run('INSERT INTO ' + header + '(' + id + ',' + total + ") VALUES ('P1',13000),('P2',9000),('P3',5000)");
  db.run(
    'INSERT INTO ' +
      detail +
      " VALUES ('P1','A',2,6000),('P1','B',1,7000),('P2','A',3,9000),('P3','C',1,5000)",
  );
  if (event === 'DELETE') {
    db.run('INSERT INTO ' + detail + " VALUES ('P1','C',1,5000)");
    db.run('UPDATE ' + header + ' SET ' + total + '=18000 WHERE ' + id + "='P1'");
  }
  const load = 'INSERT INTO ' + detail + ' SELECT * FROM inserted';
  for (const batch of [false, true]) {
    db.run('DELETE FROM inserted; DELETE FROM deleted;');
    if (event === 'INSERT') {
      db.run(
        'INSERT INTO inserted VALUES ' +
          (batch ? "('P1','C',3,15000),('P2','B',2,14000)" : "('P2','C',4,20000)"),
      );
      if (lineAmount) db.run('UPDATE inserted SET ThanhTien = 0');
      db.run(load);
    } else {
      const filter = batch ? id + " IN ('P1','P2') AND " + item + "='A'" : id + "='P1' AND " + item + "='B'";
      db.run('INSERT INTO deleted SELECT * FROM ' + detail + ' WHERE ' + filter);
      db.run('DELETE FROM ' + detail + ' WHERE ' + filter);
      if (event === 'UPDATE') {
        db.run('INSERT INTO inserted SELECT MaPTT,MaDV,ChiSoDV+1.5,ThanhTien FROM deleted');
        db.run(load);
      }
    }
    const expected = rows(
      db,
      lineAmount
        ? 'SELECT c.ChiSoDV * d.DonGia FROM CHITIETTTDV c JOIN DICHVU d ON c.MaDV=d.MaDV ORDER BY MaPTT, c.MaDV'
        : 'SELECT COALESCE(SUM(c.ThanhTien),0) FROM ' +
            header +
            ' p LEFT JOIN ' +
            detail +
            ' c USING (' +
            id +
            ') GROUP BY p.' +
            id +
            ' ORDER BY p.' +
            id,
    ).flat();
    db.run(update);
    const actual = rows(
      db,
      lineAmount
        ? 'SELECT ThanhTien FROM CHITIETTTDV ORDER BY MaPTT, MaDV'
        : 'SELECT ' + total + ' FROM ' + header + ' ORDER BY ' + id,
    ).flat();
    if (actual.length !== expected.length || actual.some((v, i) => v !== expected[i]))
      return batch
        ? 'Kiểm tra khi thay đổi nhiều dòng cùng lúc.' +
            (event === 'DELETE' ? ' Tổng phải bằng 0 khi không còn chi tiết.' : '')
        : 'Số tiền sau thao tác ' + event + ' chưa đúng.';
  }
  return '';
}
function checkTrigger(db, code, sql, schema, event) {
  const { name, table, events, body } = triggerBody(sql);
  if (event) {
    const clinic = !!schema.DONTHUOC;
    const target = clinic ? 'CHITIETDT' : 'CHITIETTTDV';
    if (!same(table, target) || !events.split(/\s*,\s*/).includes(event))
      return 'Đề yêu cầu trigger ' + event + ' trên ' + target + '.';
    schema[target].objects.push({ name, kind: 'SQL_TRIGGER', body: sql });
    return checkAmounts(db, target, body, event, code === '2024-101' || code === '2024-102');
  }
  const target = code === '102' ? 'DATPHONG' : code[0] === '3' ? 'GDUNGHO' : 'CTDICHVU';
  if (!same(table, target) || !events.includes('INSERT') || (code !== '302' && !events.includes('UPDATE')))
    return 'Kiểm tra bảng và các sự kiện cần bắt trong trigger.';
  schema[target].objects.push({ name, kind: 'SQL_TRIGGER', body: sql });
  db.run('CREATE TEMP TABLE inserted AS SELECT * FROM ' + target + ' WHERE 0');
  if (code === '302') {
    db.run(
      "INSERT INTO DOTKEUGOI(MaDot,MucTieu,TrangThai) VALUES ('D0001',100,'Dang keu goi'),('D0002',200,'Dang keu goi'),('D0003',120,'Dang keu goi')",
    );
    db.run("INSERT INTO GDUNGHO(MaGD,MaDot,TongTien) VALUES ('G0001','D0001',40)");
    // Translate the common SQL Server UPDATE alias FROM table JOIN inserted form.
    const update = body.replace(
      /^UPDATE\s+(\w+)\s+SET\s+(?:\1\.)?TrangThai\s*=\s*('[^']+')\s+FROM\s+DOTKEUGOI\s+(?:AS\s+)?\1\s+(?:INNER\s+)?JOIN\s+([\s\S]*?)\s+ON\s+([\s\S]+?)\s+WHERE\s+([\s\S]+)$/i,
      'UPDATE DOTKEUGOI AS $1 SET TrangThai=$2 FROM $3 WHERE ($4) AND ($5)',
    );
    if (!/^UPDATE\s+DOTKEUGOI\b/i.test(update) || update.includes(';'))
      throw Error(
        'Mô phỏng trigger 302 hỗ trợ một UPDATE DOTKEUGOI dựa trên inserted. Dùng SQL Server để kiểm tra cú pháp khác.',
      );
    for (const [i, vals] of ["('G0002','D0001',60)", "('G0003','D0001',1),('G0004','D0002',225)"].entries()) {
      db.run('DELETE FROM inserted; INSERT INTO inserted(MaGD,MaDot,TongTien) VALUES ' + vals);
      db.run('INSERT INTO GDUNGHO SELECT * FROM inserted');
      db.run(update);
      const state = rows(db, 'SELECT TrangThai FROM DOTKEUGOI ORDER BY MaDot').flat();
      if (state.some((s, j) => !same(s, i && j < 2 ? 'Da dat muc tieu' : 'Dang keu goi')))
        return i
          ? 'Hãy kiểm tra tổng của từng đợt và trường hợp thêm nhiều dòng.'
          : 'Khi tổng bằng mục tiêu, trạng thái phải giữ nguyên.';
    }
    return '';
  }
  const head = /^IF\s+(NOT\s+)?EXISTS\s*\(/i.exec(body);
  if (!head)
    throw Error(
      'Bản web mô phỏng trigger kiểm tra ngày theo dạng IF EXISTS (SELECT … FROM inserted …). Hãy thử dạng này hoặc chạy trên SQL Server.',
    );
  let end = head[0].length,
    level = 1,
    m = mask(body);
  while (end < m.length && level) {
    if (m[end] === '(') level++;
    if (m[end] === ')') level--;
    end++;
  }
  if (level) throw Error('Thiếu dấu đóng ngoặc của EXISTS.');
  const condition = body.slice(head[0].length, end - 1);
  const effects = mask(body.slice(end));
  if (
    !/\bTHROW\b/i.test(effects) &&
    !(/\bROLLBACK\b/i.test(effects) && /\bRAISERROR\b|\bPRINT\b/i.test(effects))
  )
    return 'Hãy báo lỗi và hủy thao tác sai bằng THROW hoặc ROLLBACK kèm thông báo.';
  if (target === 'CTDICHVU')
    db.run(
      "INSERT INTO DATPHONG(MaDatPhong,NgayCheckIn,NgayCheckOut) VALUES ('P0001','2025-05-10','2025-05-12')",
    );
  if (target === 'GDUNGHO')
    db.run("INSERT INTO DOTKEUGOI(MaDot,NgayBatDau,NgayKetThuc) VALUES ('D0001','2025-05-10','2025-05-12')");
  const fields = {
    DATPHONG: 'MaDatPhong,NgayDat,NgayCheckIn,NgayCheckOut',
    CTDICHVU: 'MaDatPhong,MaDV,NgaySuDung',
    GDUNGHO: 'MaGD,MaDot,NgayUngHo',
  }[target];
  const sample = (date, j) =>
    target === 'DATPHONG'
      ? "('P000" + j + "','2025-05-10','" + date + "','2025-05-12')"
      : target === 'CTDICHVU'
        ? "('P0001','V000" + j + "','" + date + "')"
        : "('G000" + j + "','D0001','" + date + "')";
  for (const [n, day] of ['10', '11', '12', '09', '13'].entries()) {
    db.run(
      'DELETE FROM inserted; INSERT INTO inserted(' +
        fields +
        ') VALUES ' +
        sample('2025-05-' + day, 1) +
        (n >= 3 ? ',' + sample('2025-05-11', 2) : ''),
    );
    const fails = rows(db, 'SELECT ' + (head[1] || '') + 'EXISTS (' + condition + ')')[0][0];
    if (Boolean(fails) !== n >= 3)
      return n >= 3 ? 'Chưa chặn ngày nằm ngoài khoảng hợp lệ.' : 'Chặn nhầm ngày hợp lệ, kể cả hai đầu mốc.';
  }
  return '';
}
module.exports = { inspect, checkSchema, applyDdl, checkRule, checkTrigger };
