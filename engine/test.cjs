const { evaluate } = require('./evaluate.cjs');
const course = require('../dist/course.json');
const init = require('../dist/sql-asm.js');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { createHash } = require('node:crypto');
const asset = (file) => readFileSync(require.resolve('../dist/' + file));
for (const [parent, file] of [
  ['index.html', 'app.js'],
  ['index.html', 'app.css'],
  ['app.js', 'course.json'],
  ['app.js', 'practice.js'],
]) {
  const version = createHash('sha256').update(asset(file)).digest('hex').slice(0, 12);
  assert.ok(asset(parent).includes('/' + file + '?v=' + version), 'Stale asset reference: ' + file);
}
init().then((SQL) => {
  let pass = 0;
  for (const [code, exam] of Object.entries(course.exams)) {
    for (const [i, q] of exam.questions.entries()) {
      const r = evaluate(SQL, course, { code, i, sql: q.sql });
      if (r.passed) pass++;
      else console.log('FAILED', code, q.num, r.error || r.message);
    }
  }
  console.log('Passed', pass, 'of 108');
  assert.equal(pass, 108);
  assert.equal(Object.keys(course.exams).length, 12);
  for (const [code, exam] of Object.entries(course.exams)) {
    const src = course.dbs[exam.db];
    const tables = Object.keys(src.tables);
    const counts = 'SELECT ' + tables.map((t) => '(SELECT COUNT(*) FROM ' + t + ') AS ' + t).join(', ');
    const runSelected = (i, sql) => evaluate(SQL, course, { code, i, sql, selected: true });
    const sampleCounts = tables.map((t) => src.sample[t].length);
    assert.equal(exam.questions.length, 9);
    assert.equal(
      exam.questions.reduce((s, q) => s + q.points, 0),
      10,
    );
    if (exam.year) {
      const trigger = exam.questions[3];
      assert.ok(
        runSelected(
          3,
          trigger.sql.replace(
            'AFTER ' + trigger.event,
            'AFTER ' + (trigger.event === 'INSERT' ? 'DELETE' : 'INSERT'),
          ),
        ).error,
      );
      assert.ok(runSelected(3, trigger.sql.replace('ChiSoDV *', 'ChiSoDV +').replace('SUM(', 'MAX(')).error);
      for (const q of exam.questions.slice(4)) {
        assert.equal(q.expected.length, 2);
        assert.ok(q.expected[0].rows.length);
      }
    }
    assert.equal(tables.length, 6);
    assert.equal(
      sampleCounts.reduce((a, b) => a + b, 0),
      src.count,
    );
    // Move between sections out of order. Editing a table must never affect a different run.
    for (const i of [4, 1, 0, 2, 5, 3, 6, 7, 8]) {
      if (i === 0) {
        assert.deepEqual(Object.keys(runSelected(i, 'SELECT 1').schema), []);
        assert.ok(runSelected(i, counts).error);
        continue;
      }
      const actual = runSelected(i, counts);
      assert.equal(actual.error, undefined, code + ' question ' + i);
      assert.deepEqual(actual.sets[0].rows[0], i < 4 ? tables.map(() => 0) : sampleCounts);
      for (const name of tables) {
        assert.ok(
          actual.schema[name].columns.some((c) => c.pk),
          code + ' ' + name,
        );
      }
    }
    assert.equal(runSelected(4, 'DELETE FROM ' + tables[tables.length - 1]).affected, sampleCounts.at(-1));
    assert.deepEqual(runSelected(4, counts).sets[0].rows[0], sampleCounts);
    assert.deepEqual(
      runSelected(3, counts).sets[0].rows[0],
      tables.map(() => 0),
    );
  }
  console.log('All twelve exams start each question with the correct tables and row counts.');
  const run = (i, sql, selected = false, code = '101') => evaluate(SQL, course, { code, i, sql, selected });
  const charge =
    'CREATE TRIGGER cost ON CHITIETTTDV AFTER INSERT AS BEGIN UPDATE c SET c.ThanhTien = i.ChiSoDV * d.DonGia FROM CHITIETTTDV c JOIN inserted i ON i.MaPTT=c.MaPTT AND i.MaDV=c.MaDV JOIN DICHVU d ON d.MaDV=i.MaDV; END;';
  assert.ok(run(3, charge, false, '2024-101').passed);
  assert.equal(run(0, course.exams['2024-201'].questions[0].sql, false, '2024-202').passed, false);
  assert.equal(run(0, course.exams['2024-202'].questions[0].sql, false, '2024-201').passed, false);
  assert.equal(run(8, course.exams['2024-201'].questions[8].sql, false, '2024-202').passed, false);
  assert.equal(
    run(7, course.exams['2024-101'].questions[7].sql.replace('LEFT JOIN', 'JOIN'), false, '2024-101').passed,
    false,
  );
  assert.match(
    run(4, 'WITH a AS (SELECT MaBN FROM BENHNHAN) SELECT * FROM a', false, '2024-302').error,
    /CTE/,
  );
  // Catch CTEs even if a student's last SELECT would otherwise earn full marks.
  const correct = course.exams['101'].questions[4].sql;
  const cte = 'WITH a AS (' + correct.replace(/;\s*$/, '') + ') SELECT * FROM a';
  for (const sql of [
    cte,
    ';wItH/* tên */[Đơn đặt phòng] (x, y) AS (SELECT 1, 2) SELECT * FROM [Đơn đặt phòng]',
    'SELECT 0;\nWITH "x" AS (SELECT 1), b AS (SELECT * FROM "x") SELECT * FROM b',
    'WITH ĐơnHàng -- tên\n(c)AS(SELECT 1) SELECT c FROM ĐơnHàng',
    'WITH RECURSIVE a(x) AS (SELECT 1) SELECT * FROM a',
    'WITH a AS NOT MATERIALIZED (SELECT 1) SELECT * FROM a',
    'SELECT * FROM (WITH a AS (SELECT 1) SELECT * FROM a) t',
  ]) {
    for (const selected of [false, true]) {
      const r = run(4, sql, selected);
      assert.equal(r.passed, false);
      assert.match(r.error, /CTE .*truy vấn con/);
      assert.deepEqual(r.sets, []);
    }
  }
  assert.match(run(3, 'CREATE TRIGGER t ON PHONG AFTER INSERT AS BEGIN ' + cte + ' END').error, /CTE/);
  assert.ok(run(4, '/* WITH a AS ( */ -- WITH b AS (SELECT 9)\n' + correct).passed);
  assert.deepEqual(run(4, "SELECT N'WITH a AS (''test'')' AS GhiChu", true).sets[0].rows, [
    ["WITH a AS ('test')"],
  ]);
  assert.equal(run(4, 'SELECT 1 AS [WITH a AS (x)]', true).error, undefined);
  assert.equal(
    run(4, 'SELECT TOP (1) WITH TIES MaPH AS Ma FROM PHONG ORDER BY MaPH', true).sets[0].rows.length,
    1,
  );
  const check = course.exams['101'].questions[1].sql.replace('ADD CONSTRAINT', 'WITH CHECK ADD CONSTRAINT');
  assert.ok(run(1, check).passed);
  console.log('CTE checks passed for grading, selections, comments, identifiers, WITH CHECK and WITH TIES.');
  require('./test-functions.cjs')(run, course);
  assert.equal(run(4, 'SELECT MaDV,TenDV FROM DICHVU').passed, false);
  assert.equal(run(4, 'SELECT * FROM PHONG', true).sets[0].rows.length, 12);
  assert.equal(run(4, 'SELECT COUNT(*) FROM CT_GDUNGHO', true, '302').sets[0].rows[0][0], 24);
  assert.equal(
    run(1, "ALTER TABLE PHONG ADD CHECK (LoaiPhong <> 'Deluxe' OR GiaPhong >=500000)").passed,
    false,
  );
  assert.equal(run(3, course.exams['101'].questions[3].sql.replace('NOT BETWEEN', 'BETWEEN')).passed, false);
  assert.equal(run(3, 'SELECT COUNT(*) FROM PHONG', true).sets[0].rows[0][0], 0);
  assert.ok(run(0, 'SELECT COUNT(*) FROM PHONG', true).error);
  assert.equal(
    run(4, course.exams['101'].questions[4].sql.replace('Da xac nhan', 'Đã xác nhận')).passed,
    true,
  );
  assert.equal(run(8, 'SELECT MaDV,TenDV FROM DICHVU WHERE 1=0', false, '202').passed, false);
  assert.equal(run(5, course.exams['101'].questions[5].sql.replace(' DESC', ' ASC')).passed, false);
  assert.equal(run(4, 'DELETE FROM PHONG', true).passed, false);
  assert.equal(run(4, 'SELECT COUNT(*) FROM PHONG', true).sets[0].rows[0][0], 12);
  console.log('All additional checks passed.');
});
