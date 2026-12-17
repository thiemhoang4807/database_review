const catalog = fetch('/course.json').then((r) => {
  if (!r.ok) throw Error('Không tải được dữ liệu');
  return r.json();
});
let worker = null,
  inflight = Promise.resolve();
function solve(data) {
  return new Promise((resolve, reject) => {
    if (!worker) worker = new Worker('/practice.js');
    const fail = () => {
      worker?.terminate();
      worker = null;
      clearTimeout(timer);
      reject(new Error('Không khởi động được bộ chạy SQL.'));
    };
    const timer = setTimeout(() => {
      worker?.terminate();
      worker = null;
      resolve({
        passed: false,
        error: 'Câu lệnh quá 10 giây. Kiểm tra phép nối và số lượng dòng rồi thử lại.',
      });
    }, 10000);
    worker.onerror = fail;
    worker.onmessage = ({ data: r }) => {
      clearTimeout(timer);
      resolve(r);
    };
    worker.postMessage(data);
  });
}
export async function api(path, data) {
  if (path === 'ping') {
    const r = await fetch('/coffee.svg', { cache: 'no-store' });
    if (!r.ok) throw Error();
    return { ok: true };
  }
  const course = await catalog;
  if (path === 'course') return course;
  if (path === 'solution') return { sql: course.exams[data.code].questions[data.i].sql };
  if (path === 'run') {
    const job = inflight.then(() => solve(data));
    inflight = job.catch(() => {});
    return job;
  }
  throw Error('Không có thao tác này.');
}
