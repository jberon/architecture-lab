import { useReducer, useEffect, useCallback } from 'react';
import { generateId } from '../lib/utils';
import { INITIAL_STATE, simulationReducer, validatePayload, type ReferralPayload } from './simulation-state';

export function useGuidedSimulation() {
  const [state, dispatch] = useReducer(simulationReducer, INITIAL_STATE);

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

  return { state, submitReferral, toggleOutage, toggleWorker, redrive, resetSimulation };
}
