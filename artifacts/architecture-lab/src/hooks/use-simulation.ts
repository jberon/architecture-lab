import { useReducer, useEffect, useCallback, useState } from 'react';
import { generateId } from '../lib/utils';
import { INITIAL_STATE, simulationReducer, validatePayload, type ReferralPayload, type SimulationState } from './simulation-state';
export type { Referral, ReferralPriority, ReferralStatus, SimulationEvent } from './simulation-state';

// Versioned to avoid restoring older, unrestricted patient identifiers.
const STORAGE_KEY = 'architecture-lab-simulation-v2';

export function useSimulation() {
  const [storageError, setStorageError] = useState<string>();
  const [state, dispatch] = useReducer(simulationReducer, INITIAL_STATE, (initial): SimulationState => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (!stored) return initial;
      const value = JSON.parse(stored);
      if (!Array.isArray(value.referrals) || !Array.isArray(value.events) ||
          typeof value.isOutage !== 'boolean' || typeof value.queueWorkerRunning !== 'boolean' ||
          !value.metrics || !['totalProcessed', 'totalFailed', 'totalDuplicates'].every(k => Number.isFinite(value.metrics[k])) ||
          !value.referrals.every((r: any) => r && !validatePayload(r) && typeof r.id === 'string' &&
            ['queued', 'retrying', 'delivered', 'dead-letter'].includes(r.status) &&
            [r.createdAt, r.updatedAt, r.attemptCount, r.retryCount].every(Number.isFinite)) ||
          !value.events.every((e: any) => e && typeof e.id === 'string' && typeof e.action === 'string' &&
            typeof e.detail === 'string' && typeof e.referralId === 'string' && Number.isFinite(e.timestamp))) {
        return { ...initial, notice: 'Saved demo data was invalid. Started a new simulation.' };
      }
      return value;
    } catch {
      return { ...initial, notice: 'Saved demo data could not be read. Started a new simulation.' };
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      setStorageError(undefined);
    } catch {
      setStorageError('Browser storage is unavailable or full. Changes are only in memory and may be lost on reload.');
    }
  }, [state]);
  const submitReferral = useCallback((payload: ReferralPayload) => {
    dispatch({ type: 'submit', payload, now: Date.now(), id: generateId() });
    return !validatePayload(payload);
  }, []);
  const toggleOutage = useCallback(() => dispatch({ type: 'outage', now: Date.now(), id: generateId() }), []);
  const toggleWorker = useCallback(() => dispatch({ type: 'worker', now: Date.now(), id: generateId() }), []);
  const redrive = useCallback((referralId: string) => dispatch({ type: 'redrive', referralId, now: Date.now(), id: generateId() }), []);
  const resetSimulation = useCallback(() => dispatch({ type: 'reset' }), []);
  useEffect(() => {
    if (!state.queueWorkerRunning) return;
    const timer = setInterval(() => dispatch({ type: 'tick', now: Date.now(), id: generateId() }), 1000);
    return () => clearInterval(timer);
  }, [state.queueWorkerRunning]);
  return { state, storageError, submitReferral, toggleOutage, toggleWorker, redrive, resetSimulation };
}