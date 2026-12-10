import { test } from 'node:test';
import assert from 'node:assert/strict';
import { simulationReducer, INITIAL_STATE, type ReferralPayload } from './simulation-state';

test('Guided Simulation: Problem, Outage, Redrive, and Duplicate Flow', () => {
  let state = { ...INITIAL_STATE };
  const now = Date.now();
  
  // Step 2: Record First (Happy Path)
  const payloadA: ReferralPayload = {
    patientId: 'SIM-11111',
    specialty: 'Cardiology',
    priority: 'routine',
    idempotencyKey: 'idem_A'
  };
  
  state = simulationReducer(state, { type: 'submit', payload: payloadA, now, id: '1' });
  assert.equal(state.referrals.length, 1);
  assert.equal(state.referrals[0].status, 'queued');
  
  // Worker processes it
  state = simulationReducer(state, { type: 'tick', now: now + 1000, id: 't1' });
  assert.equal(state.referrals[0].status, 'delivered');
  
  // Step 3: Destination Outage
  state = simulationReducer(state, { type: 'outage', now: now + 2000, id: '2' });
  assert.equal(state.isOutage, true);
  
  const payloadB: ReferralPayload = {
    patientId: 'SIM-22222',
    specialty: 'Neurology',
    priority: 'urgent',
    idempotencyKey: 'idem_B'
  };
  
  state = simulationReducer(state, { type: 'submit', payload: payloadB, now: now + 3000, id: '3' });
  assert.equal(state.referrals[0].status, 'queued'); // 22222 is queued
  
  // Worker processes B into retry state due to outage
  state = simulationReducer(state, { type: 'tick', now: now + 4000, id: 't2' });
  assert.equal(state.referrals[0].status, 'retrying');
  assert.equal(state.referrals[0].attemptCount, 1);
  
  // Exhaust retries manually to push to dead-letter (attempt 2, 3, 4)
  state = simulationReducer(state, { type: 'tick', now: now + 8000, id: 't3' }); // attempt 2
  state = simulationReducer(state, { type: 'tick', now: now + 14000, id: 't4' }); // attempt 3
  state = simulationReducer(state, { type: 'tick', now: now + 24000, id: 't5' }); // attempt 4 (exhausted)
  
  assert.equal(state.referrals[0].status, 'dead-letter');
  
  // Step 4: Recover and Redrive
  state = simulationReducer(state, { type: 'outage', now: now + 25000, id: '4' });
  assert.equal(state.isOutage, false);
  
  state = simulationReducer(state, { type: 'redrive', referralId: state.referrals[0].id, now: now + 26000, id: '5' });
  assert.equal(state.referrals[0].status, 'queued');
  
  // Worker processes redrived referral
  state = simulationReducer(state, { type: 'tick', now: now + 27000, id: 't6' });
  assert.equal(state.referrals[0].status, 'delivered');
  
  // Send Duplicate
  state = simulationReducer(state, { type: 'submit', payload: payloadB, now: now + 28000, id: '6' });
  
  // Should reject duplicate, status unchanged, events logged
  assert.equal(state.referrals.length, 2); // No new referral added
  assert.equal(state.events[0].action, 'Duplicate Prevented');
  
  // Restart Flow
  state = simulationReducer(state, { type: 'reset' });
  assert.equal(state.referrals.length, 0);
  assert.equal(state.events.length, 0);
});
