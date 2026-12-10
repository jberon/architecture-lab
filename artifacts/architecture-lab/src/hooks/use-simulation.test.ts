import { afterEach, beforeEach, mock, test } from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import { act, cleanup, renderHook } from '@testing-library/react';
import { useSimulation } from './use-simulation';
import { INITIAL_STATE, simulationReducer, type SimulationState } from './simulation-state';

const STORAGE_KEY = 'architecture-lab-simulation-v2';
const WARNING = 'Browser storage is unavailable or full. Changes are only in memory and may be lost on reload.';
const payload = {
  patientId: 'SIM-12345', specialty: 'Cardiology',
  priority: 'routine' as const, idempotencyKey: 'idem_storage',
};
let browser: JSDOM;
let originalGlobals: Map<string, PropertyDescriptor | undefined>;

beforeEach(() => {
  browser = new JSDOM('<!doctype html><html><body></body></html>', { url: 'https://demo.test' });
  const globals = {
    window: browser.window,
    document: browser.window.document,
    navigator: browser.window.navigator,
    localStorage: browser.window.localStorage,
    IS_REACT_ACT_ENVIRONMENT: true,
  };
  originalGlobals = new Map();
  for (const [key, value] of Object.entries(globals)) {
    originalGlobals.set(key, Object.getOwnPropertyDescriptor(globalThis, key));
    Object.defineProperty(globalThis, key, { configurable: true, writable: true, value });
  }
  // Keep the queue worker from changing restored state during assertions.
  mock.timers.enable({ apis: ['setInterval'] });
});

afterEach(() => {
  cleanup();
  mock.restoreAll();
  mock.timers.reset();
  browser.window.close();
  for (const [key, descriptor] of originalGlobals) {
    if (descriptor) Object.defineProperty(globalThis, key, descriptor);
    else Reflect.deleteProperty(globalThis, key);
  }
});

test('empty storage starts cleanly and persists without a warning', () => {
  const { result } = renderHook(() => useSimulation());
  assert.deepEqual(result.current.state, INITIAL_STATE);
  assert.equal(result.current.storageError, undefined);
  assert.deepEqual(JSON.parse(localStorage.getItem(STORAGE_KEY)!), INITIAL_STATE);
});

for (const errorName of ['SecurityError', 'QuotaExceededError']) {
  test(`${errorName} warns while submissions remain usable in memory`, () => {
    const write = mock.method(browser.window.Storage.prototype, 'setItem', () => {
      throw new browser.window.DOMException('Storage write failed', errorName);
    });
    const { result } = renderHook(() => useSimulation());
    assert.equal(result.current.storageError, WARNING);

    act(() => { assert.equal(result.current.submitReferral(payload), true); });
    assert.equal(result.current.state.referrals.length, 1);
    assert.equal(result.current.state.referrals[0].patientId, payload.patientId);
    assert.equal(result.current.storageError, WARNING);
    assert.equal(localStorage.getItem(STORAGE_KEY), null);
    assert.ok(write.mock.callCount() >= 2);

    write.mock.restore();
    act(() => result.current.toggleWorker());
    assert.equal(result.current.storageError, undefined);
    assert.deepEqual(JSON.parse(localStorage.getItem(STORAGE_KEY)!), result.current.state);
  });
}

const invalidStates = [
  ['invalid JSON', '{broken', 'could not be read'],
  ['null JSON', 'null', 'could not be read'],
  ['missing fields', '{}', 'was invalid'],
  ['invalid metrics', JSON.stringify({ ...INITIAL_STATE, metrics: { totalProcessed: '1', totalFailed: 0, totalDuplicates: 0 } }), 'was invalid'],
  ['invalid referral', JSON.stringify({ ...INITIAL_STATE, referrals: [{ patientId: 'not-synthetic' }] }), 'was invalid'],
  ['invalid event', JSON.stringify({ ...INITIAL_STATE, events: [{ id: 'bad-event' }] }), 'was invalid'],
] as const;

for (const [label, stored, reason] of invalidStates) {
  test(`${label} starts cleanly with a notice and replaces the bad snapshot`, () => {
    localStorage.setItem(STORAGE_KEY, stored);
    const { result } = renderHook(() => useSimulation());
    const expected = {
      ...INITIAL_STATE,
      notice: `Saved demo data ${reason}. Started a new simulation.`,
    };
    assert.deepEqual(result.current.state, expected);
    assert.equal(result.current.storageError, undefined);
    assert.deepEqual(JSON.parse(localStorage.getItem(STORAGE_KEY)!), expected);
  });
}

test('blocked reads start cleanly with a notice', () => {
  mock.method(browser.window.Storage.prototype, 'getItem', () => {
    throw new browser.window.DOMException('Storage read blocked', 'SecurityError');
  });
  const { result } = renderHook(() => useSimulation());
  assert.deepEqual(result.current.state, {
    ...INITIAL_STATE,
    notice: 'Saved demo data could not be read. Started a new simulation.',
  });
});

test('valid saved referrals, events, metrics and controls restore on reload', () => {
  let saved: SimulationState = simulationReducer(INITIAL_STATE, {
    type: 'submit', payload, now: 1000, id: 'saved',
  });
  saved = simulationReducer(saved, { type: 'tick', now: 2000, id: 'delivery' });
  saved = simulationReducer(saved, { type: 'submit', payload, now: 3000, id: 'duplicate' });
  saved = simulationReducer(saved, { type: 'outage', now: 4000, id: 'outage' });
  saved = simulationReducer(saved, { type: 'worker', now: 5000, id: 'pause' });
  localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));

  const firstMount = renderHook(() => useSimulation());
  // JSON omits optional properties whose value is undefined.
  assert.deepEqual(firstMount.result.current.state, JSON.parse(JSON.stringify(saved)));
  assert.equal(firstMount.result.current.storageError, undefined);
  act(() => {
    firstMount.result.current.submitReferral({ ...payload, idempotencyKey: 'idem_after-restore' });
  });
  const beforeReload = firstMount.result.current.state;
  assert.equal(beforeReload.referrals.length, 2);
  assert.deepEqual(JSON.parse(localStorage.getItem(STORAGE_KEY)!), beforeReload);
  firstMount.unmount();

  // A fresh mount reruns initialization against only the persisted snapshot.
  const reloaded = renderHook(() => useSimulation());
  assert.deepEqual(reloaded.result.current.state, beforeReload);
  assert.equal(reloaded.result.current.storageError, undefined);
});