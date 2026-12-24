import { createRunner } from './runner.mjs';
const catalog = fetch(__COURSE_URL__).then((r) => {
  if (!r.ok) throw Error('Không tải được dữ liệu');
  return r.json();
});
let runner;
export async function api(path, data) {
  if (path === 'ping') {
    const r = await fetch('/coffee.svg', { cache: 'no-store' });
    if (!r.ok) throw Error();
    return { ok: true };
  }
  const course = await catalog;
  if (path === 'course') return course;
  if (path === 'solution') return { sql: course.exams[data.code].questions[data.i].sql };
  runner ??= createRunner(course);
  if (path === 'prepare') return runner.prepare();
  if (path === 'run') return runner.run(data);
  throw Error('Không có thao tác này.');
}
