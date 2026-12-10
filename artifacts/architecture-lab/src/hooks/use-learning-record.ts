import { useState, useEffect, useCallback, useRef } from 'react';
import { useToast } from '@/hooks/use-toast';

export interface LearningRecord {
  decisions: string;
  tests: string;
  questions: string;
  checklist: Record<string, boolean>;
}

export type SaveStatus = 'idle' | 'saving' | 'saved' | 'error' | 'in-memory-only';

export type LoadError = {
  raw: string | null;
  message: string;
} | null;

const STORAGE_KEY = 'cloud-practice-learning-record';

export const DEFAULT_RECORD: LearningRecord = {
  decisions: '',
  tests: '',
  questions: '',
  checklist: {},
};

export function validateRecord(parsed: unknown): LearningRecord {
  if (!parsed || typeof parsed !== 'object') {
    throw new Error('Record is not a valid object');
  }

  const p = parsed as any;

  if (p.decisions !== undefined && typeof p.decisions !== 'string') throw new Error('Invalid decisions field');
  if (p.tests !== undefined && typeof p.tests !== 'string') throw new Error('Invalid tests field');
  if (p.questions !== undefined && typeof p.questions !== 'string') throw new Error('Invalid questions field');

  let checklist: Record<string, boolean> = {};
  if (p.checklist !== undefined) {
    if (typeof p.checklist !== 'object' || Array.isArray(p.checklist)) {
      throw new Error('Invalid checklist field');
    }
    for (const [k, v] of Object.entries(p.checklist)) {
      if (typeof v !== 'boolean') {
        throw new Error(`Invalid checklist value for key: ${k}`);
      }
    }
    checklist = { ...p.checklist };
  }

  return {
    decisions: p.decisions || '',
    tests: p.tests || '',
    questions: p.questions || '',
    checklist,
  };
}

export function loadHelper(key: string): { status: 'ok', data: LearningRecord } | { status: 'error', raw: string | null, message: string } {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(key);
    if (!raw) {
      return { status: 'ok', data: DEFAULT_RECORD };
    }
    const parsed = JSON.parse(raw);
    const data = validateRecord(parsed);
    return { status: 'ok', data };
  } catch (e: any) {
    return { status: 'error', raw, message: e.message || 'Unknown error during read' };
  }
}

export function saveHelper(key: string, data: LearningRecord): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(data));
    return true;
  } catch (e) {
    return false;
  }
}

export function generateExportData(record: LearningRecord) {
  return {
    schemaVersion: '1.0',
    timestamp: new Date().toISOString(),
    isSelfReported: true,
    verificationStatus: 'nonverified',
    data: record
  };
}

export function useLearningRecord() {
  const { toast } = useToast();
  
  const [record, setRecord] = useState<LearningRecord>(DEFAULT_RECORD);
  const [isLoaded, setIsLoaded] = useState(false);
  const [loadError, setLoadError] = useState<LoadError>(null);
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('idle');

  const recordRef = useRef(record);
  recordRef.current = record;

  const loadErrorRef = useRef(loadError);
  loadErrorRef.current = loadError;

  useEffect(() => {
    const result = loadHelper(STORAGE_KEY);
    if (result.status === 'ok') {
      setRecord(result.data);
      recordRef.current = result.data;
      setLoadError(null);
      loadErrorRef.current = null;
    } else {
      const err = { raw: result.raw, message: result.message };
      setLoadError(err);
      loadErrorRef.current = err;
      setSaveStatus('in-memory-only');
    }
    setIsLoaded(true);
  }, []);

  const overwriteCorruptedData = useCallback(() => {
    const success = saveHelper(STORAGE_KEY, recordRef.current);
    if (success) {
      setLoadError(null);
      loadErrorRef.current = null;
      setSaveStatus('saved');
    } else {
      setSaveStatus('error');
      toast({
        title: 'Storage Error',
        description: 'Failed to overwrite. Ensure you have enough space.',
        variant: 'destructive',
      });
    }
  }, [toast]);

  const updateRecord = useCallback((updates: Partial<LearningRecord>) => {
    const prev = recordRef.current;
    const next = {
      ...prev,
      ...updates,
      checklist: updates.checklist ? { ...prev.checklist, ...updates.checklist } : prev.checklist
    };
    
    recordRef.current = next;
    setRecord(next);
    
    if (loadErrorRef.current) {
      setSaveStatus('in-memory-only');
      return;
    }

    const success = saveHelper(STORAGE_KEY, next);
    if (success) {
      setSaveStatus('saved');
    } else {
      setSaveStatus('error');
      toast({
        title: 'Storage Error',
        description: 'Failed to save learning record. Ensure you have enough space.',
        variant: 'destructive',
      });
    }
  }, [toast]);

  const retrySave = useCallback(() => {
    if (loadErrorRef.current) return;
    const success = saveHelper(STORAGE_KEY, recordRef.current);
    if (success) {
      setSaveStatus('saved');
    } else {
      setSaveStatus('error');
    }
  }, []);

  const exportRecord = useCallback(() => {
    try {
      const exportData = generateExportData(recordRef.current);
      
      const dataStr = JSON.stringify(exportData, null, 2);
      const dataBlob = new Blob([dataStr], { type: 'application/json' });
      const url = URL.createObjectURL(dataBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `learning-record-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (e) {
      console.error('Failed to export:', e);
      toast({
        title: 'Export Error',
        description: 'Failed to generate export file.',
        variant: 'destructive',
      });
    }
  }, [record, toast]);

  // Provide a debounced auto-clear for 'saved' status
  useEffect(() => {
    if (saveStatus === 'saved') {
      const timer = setTimeout(() => {
        setSaveStatus((prev) => prev === 'saved' ? 'idle' : prev);
      }, 2000);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [saveStatus]);

  return { 
    record, 
    updateRecord, 
    exportRecord, 
    isLoaded,
    loadError,
    overwriteCorruptedData,
    saveStatus,
    retrySave
  };
}
