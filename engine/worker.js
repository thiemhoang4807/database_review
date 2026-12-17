import { evaluate } from './evaluate.cjs';
importScripts('/sql-asm.js');
const ready = Promise.all([self.initSqlJs(), fetch('/course.json').then((r) => r.json())]);
onmessage = async ({ data }) => {
  try {
    const [SQL, course] = await ready;
    postMessage(evaluate(SQL, course, data));
  } catch {
    postMessage({ error: 'Không thể khởi động bộ chạy SQL. Hãy tải lại trang.', passed: false });
  }
};
