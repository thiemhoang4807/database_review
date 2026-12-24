import { evaluate } from './evaluate.cjs';
importScripts('/sql-asm.js');
let SQL, course;
onmessage = async ({ data }) => {
  try {
    SQL ??= await self.initSqlJs();
    if (data.init) {
      course = data.init;
      postMessage({ ready: true });
      return;
    }
    // Older tabs still send a query directly on the first message.
    course ??= await fetch('/course.json').then((r) => r.json());
    postMessage(evaluate(SQL, course, data));
  } catch {
    postMessage({ error: 'Không thể khởi động bộ chạy SQL. Hãy tải lại trang.', passed: false });
  }
};
