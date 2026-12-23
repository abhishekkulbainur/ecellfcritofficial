import { useCallback, useEffect, useRef, useState } from 'react';

const PREFIX = 'ecell-admin-draft:';

/**
 * Lightweight localStorage autosave for admin forms so faculty edits are preserved
 * across accidental tab reloads until explicitly saved or discarded.
 * Only writes to storage once the user modifies data compared to the opened baseline.
 */
export default function useFormDraft(scope, recordKey, form, setForm, enabled) {
  const storageKey = `${PREFIX}${scope}:${recordKey || 'new'}`;
  const [savedAt, setSavedAt] = useState('');
  const [restored, setRestored] = useState(false);
  const skipNextWriteRef = useRef(false);
  const baselineJsonRef = useRef('');

  // Capture baseline and restore any saved draft when modal / page activates
  useEffect(() => {
    if (!enabled) {
      setSavedAt('');
      setRestored(false);
      baselineJsonRef.current = '';
      return;
    }

    try {
      baselineJsonRef.current = JSON.stringify(form);
    } catch {
      baselineJsonRef.current = '';
    }

    try {
      const raw = window.localStorage.getItem(storageKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.data && typeof parsed.data === 'object') {
          skipNextWriteRef.current = true;
          setForm((prev) => ({ ...prev, ...parsed.data }));
          setSavedAt(parsed.savedAt || 'saved draft');
          setRestored(true);
        }
      }
    } catch {
      // Ignore storage read errors
    }
    // Intentionally omit `form` so baseline is captured once per activation/key change
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, storageKey, setForm]);

  // Debounced autosave when user edits differ from opened baseline
  useEffect(() => {
    if (!enabled) return undefined;
    if (skipNextWriteRef.current) {
      skipNextWriteRef.current = false;
      return undefined;
    }

    let currentJson = '';
    try {
      currentJson = JSON.stringify(form);
    } catch {
      return undefined;
    }

    if (currentJson && currentJson === baselineJsonRef.current) {
      return undefined;
    }

    const timer = window.setTimeout(() => {
      try {
        const stamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        window.localStorage.setItem(storageKey, JSON.stringify({ savedAt: stamp, data: form }));
        setSavedAt(stamp);
      } catch {
        // Ignore storage write errors
      }
    }, 500);
    return () => window.clearTimeout(timer);
  }, [enabled, storageKey, form]);

  const clearDraft = useCallback(() => {
    try {
      window.localStorage.removeItem(storageKey);
    } catch {
      // Ignore storage remove errors
    }
    setSavedAt('');
    setRestored(false);
    skipNextWriteRef.current = true;
  }, [storageKey]);

  return { savedAt, restored, clearDraft };
}
