import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

const AGENT_KEY = 'field_agent_name_v1';
const DEFAULT_NAME = 'Atharva';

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

export async function loadAgentName(): Promise<string> {
  try {
    const fromNative = await AsyncStorage.getItem(AGENT_KEY);
    if (fromNative?.trim()) {
      return fromNative.trim();
    }
  } catch {
    // fall through
  }

  const fromWeb = webGet(AGENT_KEY);
  if (fromWeb?.trim()) {
    return fromWeb.trim();
  }

  return DEFAULT_NAME;
}

export async function saveAgentName(name: string): Promise<void> {
  const trimmed = name.trim() || DEFAULT_NAME;
  webSet(AGENT_KEY, trimmed);
  await AsyncStorage.setItem(AGENT_KEY, trimmed);
}
