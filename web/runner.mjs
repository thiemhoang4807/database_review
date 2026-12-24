// Keep the execution budget independent of network speed. The first query waits for
// worker startup, and later queries reuse the same runtime with a fresh database.
function request(worker, payload, timeout, error) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => finish(reject, error), timeout);
    function finish(done, value) {
      clearTimeout(timer);
      worker.onmessage = worker.onerror = worker.onmessageerror = null;
      done(value);
    }
    worker.onmessage = ({ data }) => finish(resolve, data);
    worker.onerror = worker.onmessageerror = () =>
      finish(reject, Error('Không thể chạy SQL. Hãy tải lại trang.'));
    try {
      worker.postMessage(payload);
    } catch (e) {
      finish(reject, e);
    }
  });
}
export function createRunner(course, create = () => new Worker('/practice.js?v=2')) {
  let ready = null,
    queue = Promise.resolve();
  function reset(worker) {
    worker.terminate();
    ready = null;
  }
  function prepare() {
    if (ready) return ready;
    const worker = create();
    ready = request(
      worker,
      { init: course },
      60000,
      Error('Tải bộ chạy SQL quá 60 giây. Kiểm tra kết nối rồi thử lại.'),
    )
      .then((reply) => {
        if (!reply?.ready) throw Error('Không khởi động được bộ chạy SQL. Hãy tải lại trang.');
        return worker;
      })
      .catch((error) => {
        reset(worker);
        throw error;
      });
    return ready;
  }
  async function execute(data) {
    const worker = await prepare();
    const timeout = Error('Câu lệnh quá 10 giây. Kiểm tra phép nối và số lượng dòng rồi thử lại.');
    try {
      return await request(worker, data, 10000, timeout);
    } catch (error) {
      reset(worker);
      if (error === timeout) return { passed: false, error: timeout.message };
      throw error;
    }
  }
  function run(data) {
    const task = queue.then(() => execute(data));
    queue = task.catch(() => {});
    return task;
  }
  return { prepare, run };
}
