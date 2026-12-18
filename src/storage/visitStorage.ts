import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Visit } from '../types/visit';

const STORAGE_KEY = 'field_visits_v1';

export async function loadVisits(): Promise<Visit[]> {
  const raw = await AsyncStorage.getItem(STORAGE_KEY);
  if (!raw) {
    return [];
  }

  const parsed = JSON.parse(raw) as Visit[];
  if (!Array.isArray(parsed)) {
    return [];
  }

  return parsed;
}

export async function saveVisits(visits: Visit[]): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(visits));
}

export async function clearVisits(): Promise<void> {
  await AsyncStorage.removeItem(STORAGE_KEY);
}

export { getTodaysVisits, isSameLocalDay } from './visitSelectors';
