import { test } from 'node:test';
import assert from 'node:assert/strict';
import { INITIAL_STATE, simulationReducer as reduce, validatePayload } from './simulation-state.ts';

const payload = { patientId: 'SIM-12345', specialty: 'Cardiology', priority: 'routine' as const, idempotencyKey: 'idem_test' };
const submit = { type: 'submit' as const, payload, now: 0, id: 'a' };
const tick = (now: number) => ({ type: 'tick' as const, now, id: `tick-${now}` });

test('only synthetic identifiers and supported payload values accepted', () => {
  assert.equal(validatePayload(payload), undefined);
  for (const patientId of ['', ' ', 'PT-12345', 'SIM-12345 ', 'Jane Doe']) {
    const state = reduce(INITIAL_STATE, { ...submit, payload: { ...payload, patientId } });
    assert.equal(state.referrals.length, 0);
    assert.ok(state.notice);
  }
  for (const idempotencyKey of ['', ' ', 'idem_ ', 'idem_a b', 'idem_' + 'a'.repeat(65)]) {
    assert.ok(validatePayload({ ...payload, idempotencyKey }));
  }
  assert.ok(validatePayload({ ...payload, specialty: 'Other' }));
});

test('saved payload replays after key rotation, conflicts do not count as duplicates', () => {
  const accepted = reduce(INITIAL_STATE, submit);
  const rotated = { ...payload, idempotencyKey: 'idem_rotated' };
  assert.notEqual(rotated.idempotencyKey, submit.payload.idempotencyKey);
  const replay = reduce(accepted, { ...submit, now: 86400001, id: 'replay' });
  assert.equal(replay.referrals.length, 1);
  assert.equal(replay.metrics.totalDuplicates, 1);
  assert.equal(replay.events[0].action, 'Duplicate Prevented');
  const conflict = reduce(replay, { ...submit, payload: { ...payload, priority: 'urgent' } });
  assert.equal(conflict.referrals.length, 1);
  assert.equal(conflict.referrals[0].priority, 'routine');
  assert.equal(conflict.metrics.totalDuplicates, 1);
  assert.equal(conflict.events[0].action, 'Payload Conflict');
});

test('outage makes four attempts and exactly three retries, then redrive recovers', () => {
  let state = reduce(reduce(INITIAL_STATE, submit), { type: 'outage', now: 0, id: 'outage' });
  for (const [now, nextRetryAt, attempts] of [[0, 2000, 1], [2000, 6000, 2], [6000, 14000, 3]]) {
    state = reduce(state, tick(now));
    assert.equal(state.referrals[0].nextRetryAt, nextRetryAt);
    assert.equal(state.referrals[0].attemptCount, attempts);
    assert.equal(reduce(state, tick(nextRetryAt - 1)), state);
  }
  state = reduce(state, tick(14000));
  assert.equal(state.referrals[0].status, 'dead-letter');
  assert.equal(state.referrals[0].attemptCount, 4);
  assert.equal(state.referrals[0].retryCount, 3);
  assert.equal(state.metrics.totalFailed, 1);
  assert.equal(reduce(state, tick(20000)), state);
  state = reduce(state, { type: 'outage', now: 20000, id: 'recover' });
  state = reduce(state, { type: 'redrive', referralId: 'ref_a', now: 20000, id: 'redrive' });
  assert.equal(state.referrals[0].attemptCount, 0);
  state = reduce(state, tick(21000));
  assert.equal(state.referrals[0].status, 'delivered');
  assert.equal(state.referrals[0].attemptCount, 1);
  assert.equal(state.referrals[0].retryCount, 0);
  assert.equal(state.metrics.totalProcessed, 1);
});

test('pause, reset, event cap and transitions remain deterministic and immutable', () => {
  const before = JSON.stringify(INITIAL_STATE);
  assert.deepEqual(reduce(INITIAL_STATE, submit), reduce(INITIAL_STATE, submit));
  assert.equal(JSON.stringify(INITIAL_STATE), before);
  let state = reduce(INITIAL_STATE, submit);
  state = reduce(state, { type: 'worker', now: 0, id: 'pause' });
  assert.equal(reduce(state, tick(10000)), state);
  for (let i = 0; i < 510; i++) state = reduce(state, { ...submit, id: `replay-${i}` });
  assert.equal(state.events.length, 500);
  assert.equal(state.referrals.length, 1);
  assert.deepEqual(reduce(state, { type: 'reset' }), INITIAL_STATE);
});