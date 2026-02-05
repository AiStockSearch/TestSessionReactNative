// Хук для сохранения состояния в localStorage (web) или in-memory (native)

import { useState, useEffect } from 'react';
import { Platform } from 'react-native';

const STORAGE_PREFIX = '@sessions_app_';

// In-memory storage для native платформ
const memoryStorage: Record<string, string> = {};

function getItem(key: string): string | null {
  if (Platform.OS === 'web' && typeof window !== 'undefined' && window.localStorage) {
    try {
      return window.localStorage.getItem(`${STORAGE_PREFIX}${key}`);
    } catch {
      return null;
    }
  }
  return memoryStorage[`${STORAGE_PREFIX}${key}`] || null;
}

function setItem(key: string, value: string): void {
  if (Platform.OS === 'web' && typeof window !== 'undefined' && window.localStorage) {
    try {
      window.localStorage.setItem(`${STORAGE_PREFIX}${key}`, value);
    } catch {
      // Ignore errors
    }
  } else {
    memoryStorage[`${STORAGE_PREFIX}${key}`] = value;
  }
}

export function usePersistedState<T>(
  key: string,
  initialValue: T,
): [T, (value: T) => void] {
  const [state, setState] = useState<T>(() => {
    try {
      const item = getItem(key);
      if (item !== null) {
        return JSON.parse(item) as T;
      }
    } catch {
      // Ignore parse errors
    }
    return initialValue;
  });

  useEffect(() => {
    try {
      setItem(key, JSON.stringify(state));
    } catch {
      // Ignore save errors
    }
  }, [key, state]);

  return [state, setState];
}
