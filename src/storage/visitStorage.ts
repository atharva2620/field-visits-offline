import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import { normalizeVisit, type Visit } from '../types/visit';

const STORAGE_KEY = 'field_visits_v1';

function webGet(key: string): string | null {
  if (Platform.OS !== 'web' || typeof localStorage === 'undefined') {
    return null;
  }
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function webSet(key: string, value: string): void {
  if (Platform.OS !== 'web' || typeof localStorage === 'undefined') {
    return;
  }
  try {
    localStorage.setItem(key, value);
  } catch {
    // ignore quota / private mode
  }
}

function parseVisits(raw: string | null): Visit[] {
  if (!raw) {
    return [];
  }
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed.map((item) => normalizeVisit(item as Visit));
  } catch {
    return [];
  }
}

export async function loadVisits(): Promise<Visit[]> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    const fromAsync = parseVisits(raw);
    if (fromAsync.length > 0) {
      return fromAsync;
    }
  } catch {
    // fall through to web backup
  }

  return parseVisits(webGet(STORAGE_KEY));
}

export async function saveVisits(visits: Visit[]): Promise<void> {
  const payload = JSON.stringify(visits);
  // Dual-write so a browser refresh always finds the latest visits.
  webSet(STORAGE_KEY, payload);
  await AsyncStorage.setItem(STORAGE_KEY, payload);
}

export async function clearVisits(): Promise<void> {
  webSet(STORAGE_KEY, '[]');
  await AsyncStorage.removeItem(STORAGE_KEY);
}

export { getTodaysVisits, isSameLocalDay } from './visitSelectors';
