export type ReferralStatus = 'queued' | 'delivered' | 'retrying' | 'dead-letter';
export type ReferralPriority = 'routine' | 'urgent' | 'stat';
export interface ReferralPayload {
  patientId: string;
  specialty: string;
  priority: ReferralPriority;
  idempotencyKey: string;
}
export interface Referral extends ReferralPayload {
  id: string;
  status: ReferralStatus;
  createdAt: number;
  updatedAt: number;
  attemptCount: number;
  retryCount: number;
  nextRetryAt?: number;
}
export interface SimulationEvent {
  id: string;
  timestamp: number;
  referralId: string;
  action: string;
  detail: string;
  type: 'info' | 'warning' | 'error' | 'success';
}
export interface SimulationState {
  referrals: Referral[];
  events: SimulationEvent[];
  isOutage: boolean;
  queueWorkerRunning: boolean;
  metrics: { totalProcessed: number; totalFailed: number; totalDuplicates: number };
  notice?: string;
}
export const INITIAL_STATE: SimulationState = {
  referrals: [], events: [], isOutage: false, queueWorkerRunning: true,
  metrics: { totalProcessed: 0, totalFailed: 0, totalDuplicates: 0 },
};
export function validatePayload(payload: ReferralPayload): string | undefined {
  if (!/^SIM-\d{5}$/.test(payload.patientId)) return 'Use a synthetic patient ID: SIM- followed by exactly five digits. Do not enter real patient data.';
  if (!/^idem_[A-Za-z0-9-]{1,64}$/.test(payload.idempotencyKey)) return 'Use a synthetic key: idem_ followed by 1–64 letters, digits or hyphens (no spaces).';
  if (!['Cardiology', 'Neurology', 'Orthopedics', 'Oncology', 'Primary Care'].includes(payload.specialty)) return 'Choose a listed specialty.';
  if (!['routine', 'urgent', 'stat'].includes(payload.priority)) return 'Choose a listed priority.';
  return undefined;
}
type Action =
  | { type: 'submit'; payload: ReferralPayload; now: number; id: string }
  | { type: 'outage' | 'worker' | 'tick'; now: number; id: string }
  | { type: 'redrive'; referralId: string; now: number; id: string }
  | { type: 'reset' };

// All timestamps and random identifiers arrive in actions, never inside transitions.
export function simulationReducer(state: SimulationState, action: Action): SimulationState {
  if (action.type === 'reset') return INITIAL_STATE;
  const events: SimulationEvent[] = [];
  const event = (referralId: string, name: string, detail: string, type: SimulationEvent['type'] = 'info') => {
    events.unshift({ id: `${action.id}-${events.length}`, timestamp: action.now, referralId, action: name, detail, type });
  };
  const finish = (next: SimulationState) => ({ ...next, events: [...events, ...state.events].slice(0, 500) });
  if (action.type === 'submit') {
    const error = validatePayload(action.payload);
    if (error) return { ...state, notice: error };
    const existing = state.referrals.find(r => r.idempotencyKey === action.payload.idempotencyKey);
    if (existing) {
      const matches = existing.patientId === action.payload.patientId && existing.specialty === action.payload.specialty && existing.priority === action.payload.priority;
      const notice = matches
        ? `Duplicate prevented: existing referral ${existing.id}. No cached HTTP response is implemented.`
        : `Payload conflict: this key belongs to ${existing.id} with different data. Use a new key.`;
      event(existing.id, matches ? 'Duplicate Prevented' : 'Payload Conflict', notice, matches ? 'warning' : 'error');
      return finish({ ...state, notice, metrics: { ...state.metrics, totalDuplicates: state.metrics.totalDuplicates + (matches ? 1 : 0) } });
    }
    const referral: Referral = { ...action.payload, id: `ref_${action.id}`, createdAt: action.now, updatedAt: action.now, status: 'queued', attemptCount: 0, retryCount: 0 };
    event(referral.id, 'Received', 'Synthetic payload accepted locally. Queued for simulated delivery.');
    return finish({ ...state, referrals: [referral, ...state.referrals], notice: `Accepted ${referral.id} into the simulated queue.` });
  }
  if (action.type === 'outage') {
    event('System', 'Outage Config', `Simulated outage ${state.isOutage ? 'resolved' : 'active'}.`);
    return finish({ ...state, isOutage: !state.isOutage });
  }
  if (action.type === 'worker') {
    event('System', 'Worker Config', `Worker ${state.queueWorkerRunning ? 'paused' : 'running'}.`);
    return finish({ ...state, queueWorkerRunning: !state.queueWorkerRunning });
  }
  if (action.type === 'redrive') {
    if (!state.referrals.some(r => r.id === action.referralId && r.status === 'dead-letter')) return state;
    event(action.referralId, 'Manual Redrive', 'New delivery cycle: attempts and retries reset to zero.');
    return finish({ ...state, referrals: state.referrals.map(r => r.id === action.referralId ? { ...r, status: 'queued', attemptCount: 0, retryCount: 0, nextRetryAt: undefined, updatedAt: action.now } : r) });
  }
  if (!state.queueWorkerRunning) return state;
  const metrics = { ...state.metrics };
  const referrals = state.referrals.map(ref => {
    if (ref.status === 'delivered' || ref.status === 'dead-letter' || (ref.nextRetryAt !== undefined && action.now < ref.nextRetryAt)) return ref;
    const attemptCount = ref.attemptCount + 1;
    const retryCount = attemptCount - 1;
    event(ref.id, 'Processing', `Simulated delivery attempt ${attemptCount} (retry ${retryCount} of 3).`);
    const base = { ...ref, attemptCount, retryCount, updatedAt: action.now, nextRetryAt: undefined };
    if (!state.isOutage) {
      metrics.totalProcessed++;
      event(ref.id, 'Delivered', 'Simulated downstream delivery succeeded; no external API was called.', 'success');
      return { ...base, status: 'delivered' as const };
    }
    if (attemptCount === 4) {
      metrics.totalFailed++;
      event(ref.id, 'Failed', 'Four attempts exhausted (initial attempt + 3 retries). Moved to Dead Letter.', 'error');
      return { ...base, status: 'dead-letter' as const };
    }
    const backoff = 2000 * 2 ** (attemptCount - 1);
    event(ref.id, 'Delay', `Outage: retry ${attemptCount} scheduled in ${backoff / 1000}s (no jitter).`, 'warning');
    return { ...base, status: 'retrying' as const, nextRetryAt: action.now + backoff };
  });
  return events.length ? finish({ ...state, referrals, metrics }) : state;
}