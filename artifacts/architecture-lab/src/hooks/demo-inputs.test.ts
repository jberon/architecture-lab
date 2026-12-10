import { test } from 'node:test';
import * as assert from 'node:assert';
import { validatePayload, type ReferralPayload } from './simulation-state';

test('demo generated payloads pass strict validation', () => {
  const generateDemoId = () => `SIM-${Math.floor(10000 + Math.random() * 90000)}`;
  
  const happyPayload: ReferralPayload = {
    patientId: generateDemoId(),
    specialty: "Cardiology",
    priority: "routine",
    idempotencyKey: `idem_demo-happy-${Date.now()}`
  };

  const failPayload: ReferralPayload = {
    patientId: generateDemoId(),
    specialty: "Neurology",
    priority: "urgent",
    idempotencyKey: `idem_demo-fail-${Date.now()}`
  };

  const happyError = validatePayload(happyPayload);
  assert.strictEqual(happyError, undefined, `Happy payload failed: ${happyError}`);
  
  const failError = validatePayload(failPayload);
  assert.strictEqual(failError, undefined, `Fail payload failed: ${failError}`);
});
