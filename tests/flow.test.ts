import { test } from 'node:test';
import assert from 'node:assert/strict';
import { planFlow } from '../src/lib/flow.ts';

const keys = (s: 'schedule' | 'http', fail: boolean) => planFlow(s, fail).map((x) => x.key);

test('a scheduled event goes through the queue and fans out', () => {
  assert.deepEqual(keys('schedule', false), ['emit', 'queue', 'invoke', 'store', 'notify', 'done']);
});
test('a failed scheduled event returns to the queue and is retried', () => {
  assert.deepEqual(keys('schedule', true), ['emit', 'queue', 'invoke', 'fail', 'back', 'retry', 'store', 'notify', 'done']);
});
test('an HTTP request skips the queue', () => {
  assert.deepEqual(keys('http', false), ['request', 'invoke', 'store', 'notify', 'ok']);
});
test('a failed HTTP request is answered with an error and never stored', () => {
  assert.deepEqual(keys('http', true), ['request', 'invoke', 'fail', 'error']);
});
