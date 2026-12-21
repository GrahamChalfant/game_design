// Saves habits on the phone. Nothing leaves the device.
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Habit } from './habits';

const KEY = 'habits:v1';

export async function loadHabits(): Promise<Habit[]> {
  const raw = await AsyncStorage.getItem(KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function saveHabits(habits: Habit[]): Promise<void> {
  await AsyncStorage.setItem(KEY, JSON.stringify(habits));
}
