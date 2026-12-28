const { normalize, runs, compare, createDb } = require('./query.cjs');
const { inspect, checkSchema, applyDdl, checkRule, checkTrigger } = require('./checks.cjs');
function evaluate(SQL, course, { code, i, sql, selected = false }) {
  const t = performance.now();
  const exam = course.exams[code],
    q = exam.questions[i],
    src = course.dbs[exam.db];
  const result = { selected, sets: [], affected: 0 };
  try {
    const command = normalize(sql, src.name || exam.db, src.tables);
    const dql = i >= 4;
    for (const n of dql && !selected ? [0, 1] : [0]) {
      const db = createDb(SQL, i ? src : null, dql ? (n ? src.other : src.sample) : null);
      try {
        const trigger = i === 3 && /\bCREATE\s+(?:OR\s+ALTER\s+)?TRIGGER\b/i.test(command);
        const out = trigger ? { sets: [], affected: 0 } : i < 3 ? applyDdl(db, command) : runs(db, command);
        if (!n) Object.assign(result, out, { schema: inspect(db) });
        let failure = '';
        if (trigger) failure = checkTrigger(db, code, command, result.schema, q.event);
        if (selected) {
          if (failure) throw Error(failure);
          break;
        }
        if (!i) failure = checkSchema(src.tables, result.schema);
        else if (i < 3) failure = checkRule(db, q.checks);
        else if (i === 3 && !trigger) failure = 'Chưa có định nghĩa trigger.';
        else if (dql) {
          if (!n) result.expected = q.expected[0];
          failure = compare(out.sets, q.expected[n], !exam.year && i === 5);
        }
        if (failure) {
          result.passed = false;
          result.message = (n ? 'Đúng trên dữ liệu mẫu, chưa khớp bộ bổ sung. ' : '') + failure;
          break;
        }
        result.passed = true;
        result.message = dql
          ? 'Khớp kết quả SQL Server trên cả hai bộ dữ liệu.'
          : !i
            ? 'Đủ 6 bảng, cột, kiểu dữ liệu và khóa.'
            : i === 3
              ? 'Đạt các tình huống mô phỏng trigger. Hãy kiểm tra lại trên SQL Server.'
              : 'Đạt các ca thử ràng buộc và giá trị biên.';
      } finally {
        db.close();
      }
    }
  } catch (err) {
    result.passed = false;
    const message = (err.message || String(err)).slice(0, 1200);
    const missing = /no such function:\s*(\S+)/i.exec(message);
    result.error = missing
      ? 'Bản web chưa nhận ra hàm ' +
        missing[1] +
        '(). Kiểm tra tên hàm hoặc chạy trên SQL Server để đối chiếu.'
      : message;
  }
  result.ms = Math.round(performance.now() - t);
  return result;
}
module.exports = { evaluate };
