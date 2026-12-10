import { test, describe, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert';
import { JSDOM } from 'jsdom';
import { act, cleanup, renderHook } from '@testing-library/react';

import { 
  validateRecord, 
  loadHelper, 
  saveHelper, 
  DEFAULT_RECORD,
  generateExportData,
  LearningRecord,
  useLearningRecord
} from './use-learning-record';

let simulateQuotaError = false;
let simulateReadError = false;
const mockStore = new Map<string, string>();

let originalGetItem: any;
let originalSetItem: any;
let originalClear: any;

describe('Learning Record Storage Helpers', () => {
  beforeEach(() => {
    simulateQuotaError = false;
    simulateReadError = false;
    mockStore.clear();

    if (typeof Storage !== 'undefined') {
      originalGetItem = Storage.prototype.getItem;
      originalSetItem = Storage.prototype.setItem;
      originalClear = Storage.prototype.clear;

      Storage.prototype.getItem = function(key: string) {
        if (simulateReadError) throw new Error('Access denied');
        return originalGetItem ? originalGetItem.call(this, key) : (mockStore.get(key) ?? null);
      };
      
      Storage.prototype.setItem = function(key: string, value: string) {
        if (simulateQuotaError) throw new DOMException('QuotaExceededError', 'QuotaExceededError');
        if (originalSetItem) {
          originalSetItem.call(this, key, value);
        } else {
          mockStore.set(key, value);
        }
      };

      Storage.prototype.clear = function() {
        if (originalClear) originalClear.call(this);
        mockStore.clear();
      };
      
      localStorage.clear();
      localStorage.setItem('other-simulation-key', 'keep-me');
    } else {
      Object.defineProperty(global, 'localStorage', {
        value: {
          getItem: (key: string) => {
            if (simulateReadError) throw new Error('Access denied');
            return mockStore.get(key) ?? null;
          },
          setItem: (key: string, value: string) => {
            if (simulateQuotaError) throw new Error('QuotaExceededError');
            mockStore.set(key, value);
          },
          clear: () => mockStore.clear(),
        },
        writable: true,
        configurable: true,
      });
      localStorage.clear();
      localStorage.setItem('other-simulation-key', 'keep-me');
    }
  });

  afterEach(() => {
    if (typeof Storage !== 'undefined') {
      if (originalGetItem) Storage.prototype.getItem = originalGetItem;
      if (originalSetItem) Storage.prototype.setItem = originalSetItem;
      if (originalClear) Storage.prototype.clear = originalClear;
    }
  });

  test('validateRecord: handles valid data', () => {
    const valid = {
      decisions: 'SQS',
      tests: 'Tested retry',
      questions: 'None',
      checklist: { c1: true, c2: false }
    };
    const result = validateRecord(valid);
    assert.deepStrictEqual(result, valid);
  });

  test('validateRecord: throws on malformed/null/wrong types', () => {
    assert.throws(() => validateRecord(null), /Record is not a valid object/);
    assert.throws(() => validateRecord(123), /Record is not a valid object/);
    assert.throws(() => validateRecord({ decisions: 123 }), /Invalid decisions field/);
    assert.throws(() => validateRecord({ tests: true }), /Invalid tests field/);
    assert.throws(() => validateRecord({ checklist: [] }), /Invalid checklist field/);
    assert.throws(() => validateRecord({ checklist: { c1: "true" } }), /Invalid checklist value/);
  });

  test('loadHelper: returns defaults on empty storage', () => {
    const res = loadHelper('test-key');
    assert.strictEqual(res.status, 'ok');
    if (res.status === 'ok') {
      assert.deepStrictEqual(res.data, DEFAULT_RECORD);
    }
  });

  test('loadHelper: preserves raw unreadable snapshot and does not clobber on malformed JSON', () => {
    localStorage.setItem('test-key', '{bad-json');
    const res = loadHelper('test-key');
    assert.strictEqual(res.status, 'error');
    if (res.status === 'error') {
      assert.strictEqual(res.raw, '{bad-json');
      assert.ok(res.message.includes('JSON'));
    }
  });

  test('loadHelper: handles denied reads', () => {
    simulateReadError = true;
    const res = loadHelper('test-key');
    assert.strictEqual(res.status, 'error');
    if (res.status === 'error') {
      assert.strictEqual(res.message, 'Access denied');
    }
  });

  test('saveHelper: successful save', () => {
    const data: LearningRecord = { ...DEFAULT_RECORD, decisions: 'Saved' };
    const success = saveHelper('test-key', data);
    assert.strictEqual(success, true);
    assert.strictEqual(localStorage.getItem('test-key'), JSON.stringify(data));
  });

  test('saveHelper: handles quota writes', () => {
    simulateQuotaError = true;
    const data: LearningRecord = { ...DEFAULT_RECORD, decisions: 'Saved' };
    const success = saveHelper('test-key', data);
    assert.strictEqual(success, false);
    assert.strictEqual(localStorage.getItem('test-key'), null);
  });

  test('retry successful save', () => {
    simulateQuotaError = true;
    const data: LearningRecord = { ...DEFAULT_RECORD, decisions: 'Retry' };
    assert.strictEqual(saveHelper('test-key', data), false);

    simulateQuotaError = false;
    assert.strictEqual(saveHelper('test-key', data), true);
    assert.strictEqual(localStorage.getItem('test-key'), JSON.stringify(data));
  });

  test('simulation key preservation', () => {
    saveHelper('test-key', DEFAULT_RECORD);
    assert.strictEqual(localStorage.getItem('other-simulation-key'), 'keep-me');
  });

  test('export metadata generation', () => {
    const data: LearningRecord = { ...DEFAULT_RECORD, decisions: 'Export' };
    const exported = generateExportData(data);
    
    assert.strictEqual(exported.schemaVersion, '1.0');
    assert.strictEqual(exported.isSelfReported, true);
    assert.strictEqual(exported.verificationStatus, 'nonverified');
    assert.ok(new Date(exported.timestamp).getTime() > 0);
    assert.deepStrictEqual(exported.data, data);
  });
});

describe('Mounted Hook Regression', () => {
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
      Object.defineProperty(globalThis, key, { value, configurable: true, writable: true });
    }
  });

  afterEach(() => {
    cleanup();
    for (const [key, descriptor] of originalGlobals) {
      if (descriptor) {
        Object.defineProperty(globalThis, key, descriptor);
      } else {
        delete (globalThis as any)[key];
      }
    }
  });

  test('malformed load survives edits+retry, explicit overwrite success, and failed overwrite retains error/raw', () => {
    // 1. Setup corrupt data
    browser.window.localStorage.setItem('cloud-practice-learning-record', '{bad-json');

    // 2. Render hook
    const { result } = renderHook(() => useLearningRecord());

    // Initially should be in-memory-only with a loadError
    assert.strictEqual(result.current.saveStatus, 'in-memory-only');
    assert.ok(result.current.loadError);
    assert.strictEqual(result.current.loadError?.raw, '{bad-json');

    // 3. Edit record (malformed survives edits)
    act(() => {
      result.current.updateRecord({ decisions: 'New Decision' });
    });
    // Should still be in-memory-only, loadError persists, value updated
    assert.strictEqual(result.current.saveStatus, 'in-memory-only');
    assert.ok(result.current.loadError);
    assert.strictEqual(result.current.record.decisions, 'New Decision');

    // 4. Retry save is called (but guard should block it)
    act(() => {
      result.current.retrySave();
    });
    // Should still have loadError, storage still has {bad-json
    assert.ok(result.current.loadError);
    assert.strictEqual(browser.window.localStorage.getItem('cloud-practice-learning-record'), '{bad-json');

    // 5. Failed overwrite (simulate quota error)
    const originalSetItem = browser.window.Storage.prototype.setItem;
    browser.window.Storage.prototype.setItem = () => { throw new Error('QuotaExceededError'); };
    
    act(() => {
      result.current.overwriteCorruptedData();
    });
    
    // Should fail, set status to error, retain loadError state
    assert.strictEqual(result.current.saveStatus, 'error');
    assert.ok(result.current.loadError);
    assert.strictEqual(result.current.loadError?.raw, '{bad-json');

    // 6. Restore setItem and perform successful overwrite
    browser.window.Storage.prototype.setItem = originalSetItem;
    act(() => {
      result.current.overwriteCorruptedData();
    });

    // Should succeed, clear loadError, save to storage
    assert.strictEqual(result.current.saveStatus, 'saved');
    assert.strictEqual(result.current.loadError, null);
    
    const stored = JSON.parse(browser.window.localStorage.getItem('cloud-practice-learning-record') || '');
    assert.strictEqual(stored.decisions, 'New Decision');
  });
});
