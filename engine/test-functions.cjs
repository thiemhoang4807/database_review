const assert = require('node:assert/strict');
const fixtures = require('./sqlserver-results.json');

// Expected rows were captured from SQL Server 17.0 with us_english and DATEFIRST 7.
module.exports = (run, course) => {
  function query(sql, i = 4) {
    const result = run(i, sql, true);
    assert.equal(result.error, undefined, sql + ' / ' + result.error);
    return result;
  }
  let checked = 0;
  for (const { sql, expected } of fixtures) {
    assert.deepEqual(query(sql).sets[0].rows, [expected], sql);
    checked += expected.length;
  }
  console.log(checked, 'values match the SQL Server reference in', fixtures.length, 'queries.');
  const statement = "ALTER TABLE KHACHHANG\nADD CONSTRAINT CHECKSDT\nCHECK (LEFT(SoDT, 1) = '0');";
  const success = run(2, statement);
  assert.equal(success.passed, true, success.error || success.message);
  assert.ok(success.schema.KHACHHANG.objects.some((o) => o.name === 'CHECKSDT' && o.body.includes('LEFT(')));
  assert.equal(run(2, statement.replace("= '0'", "= '1'")).passed, false);
  const constraint = (condition, code = '101', i = 2, table = 'KHACHHANG') => {
    const sql =
      'ALTER TABLE [dbo].[' + table + '] WITH CHECK ADD CONSTRAINT ck_phi CHECK (' + condition + ');';
    const r = run(i, sql, false, code);
    assert.equal(r.passed, true, sql + ' / ' + (r.error || r.message));
  };
  for (const check of [
    "LeFt /* comment */ ([SoDT],1) = N'0'",
    "RIGHT(REVERSE(SoDT),1) = '0'",
    "SUBSTRING(SoDT,1,1)='0'",
    "CHARINDEX('0', SoDT)=1",
    "PATINDEX('0%', SoDT)=1",
    "ISNULL(LEFT(SoDT,1),'')='0'",
    "SoDT LIKE '[0]%'",
  ])
    constraint(check);
  constraint("LEFT(SoDT,2) IN ('09','03')", '201');
  constraint("SoDT LIKE '0[39]%'", '201');
  constraint("LEFT(SoDT,1)='0'", '301', 2, 'NGUOIUNGHO');
  constraint("Email IS NOT NULL AND CHARINDEX('@',Email)>0", '102');
  constraint("ISNULL(PATINDEX('%@%', Email),0)>0", '202');
  constraint('DATEDIFF(DAY, NgayBatDau, NgayKetThuc)>0', '302', 2, 'DOTKEUGOI');
  constraint('DATEADD(dd, 1, NgayBatDau) <= NgayKetThuc', '302', 2, 'DOTKEUGOI');
  constraint(
    'CONVERT(VARCHAR(8),NgayBatDau,112) < CONVERT(VARCHAR(8),NgayKetThuc,112)',
    '302',
    2,
    'DOTKEUGOI',
  );
  assert.deepEqual(
    query("SELECT CASE WHEN CONVERT(varchar(8), DATEFROMPARTS(2025,4,1),112)='20250401' THEN 1 ELSE 0 END")
      .sets[0].rows,
    [[1]],
  );
  const create = "CREATE TABLE testphone (s VARCHAR(12) CHECK(LEFT(s, 1)='0' AND RIGHT(s,1)='2'));";
  assert.deepEqual(
    query(create + "INSERT INTO testphone VALUES ('012');SELECT s FROM testphone;", 0).sets[0].rows,
    [['012']],
  );
  assert.match(run(0, create + "INSERT INTO testphone VALUES ('123');", true).error, /CHECK/i);
  const trigger = course.exams['101'].questions[3].sql.replace(
    'WHERE i.NgaySuDung',
    'WHERE LEFT(i.MaDatPhong,1) = LEFT(d.MaDatPhong,1) AND i.NgaySuDung',
  );
  assert.equal(run(3, trigger).passed, true);
  assert.equal(
    query('SELECT COUNT_BIG(*) FROM PHONG p LEFT JOIN DATPHONG d ON d.MaPH=p.MaPH').sets.length,
    1,
  );
  assert.deepEqual(query("SELECT 'LEFT(', 'RIGHT(', 'DATEPART(yy, d)', '01'+'23', 2+3").sets[0].rows, [
    ['LEFT(', 'RIGHT(', 'DATEPART(yy, d)', '0123', 5],
  ]);
  assert.match(run(4, "SELECT LEFT('abc',-1)", true).error, /không âm/);
  assert.match(run(4, 'SELECT UNKNOWN_SQL_FN(10)', true).error, /UNKNOWN_SQL_FN/);
  console.log('Functions work in CREATE, ALTER, SELECT and simulated triggers.');
};
