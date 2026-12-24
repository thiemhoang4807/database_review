import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createRunner } from '../web/runner.mjs';

test('The 10s query timer starts after the worker is ready, including after retry', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  let created = 0,
    terminated = 0;
  function create() {
    created++;
    return {
      postMessage(data) {
        if (data.init) setTimeout(() => this.onmessage({ data: { ready: true } }), 15000);
        else if (!data.slow) this.onmessage({ data: { value: data.value } });
      },
      terminate() {
        terminated++;
      },
    };
  }
  const runner = createRunner({}, create);
  const startup = runner.prepare();
  const first = runner.run({ value: 1 });
  t.mock.timers.tick(15001);
  await startup;
  assert.deepEqual(await first, { value: 1 });
  assert.equal(created, 1);
  const slow = runner.run({ slow: true });
  await new Promise((resolve) => setImmediate(resolve));
  t.mock.timers.tick(10001);
  assert.match((await slow).error, /10 giây/);
  assert.equal(terminated, 1);
  const next = runner.run({ value: 2 });
  const last = runner.run({ value: 3 });
  await new Promise((resolve) => setImmediate(resolve));
  t.mock.timers.tick(15001);
  assert.deepEqual(await Promise.all([next, last]), [{ value: 2 }, { value: 3 }]);
  assert.equal(created, 2);
});
test('A failed download is retriable and never graded as a wrong answer', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  let failed = true;
  const runner = createRunner({}, () => ({
    postMessage(data) {
      if (!failed) this.onmessage({ data: data.init ? { ready: true } : { passed: true } });
    },
    terminate() {
      failed = false;
    },
  }));
  const pending = runner.prepare();
  t.mock.timers.tick(60001);
  await assert.rejects(pending, /60 giây/);
  assert.equal((await runner.run({})).passed, true);
});
