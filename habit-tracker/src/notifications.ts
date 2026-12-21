// Local notifications: scheduled on the phone, repeating weekly. No server involved.
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import type { Habit } from './habits';

const CHANNEL_ID = 'habit-reminders';

// Notifications only exist on a phone. In a browser preview these functions do nothing.
const supported = Platform.OS === 'ios' || Platform.OS === 'android';

// Show the banner even when the app is open.
if (supported) Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

/** Asks for permission if needed. Returns true if notifications are allowed. */
export async function ensurePermission(): Promise<boolean> {
  if (!supported) return true;
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
      name: 'Habit reminders',
      importance: Notifications.AndroidImportance.HIGH,
    });
  }
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  if (!current.canAskAgain) return false;
  const asked = await Notifications.requestPermissionsAsync();
  return asked.granted;
}

/**
 * Throws away every scheduled reminder and schedules them again from the habit list.
 * Doing it from scratch each time means reminders can never drift out of step with the habits.
 * One repeating weekly notification per habit per chosen day.
 */
export async function rescheduleAll(habits: Habit[]): Promise<void> {
  if (!supported) return;
  await Notifications.cancelAllScheduledNotificationsAsync();
  for (const habit of habits) {
    for (const day of habit.days) {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: habit.name,
          body: 'Time for your habit. Open the app to check it off.',
          data: { habitId: habit.id },
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
          channelId: CHANNEL_ID,
          weekday: day + 1, // expo-notifications counts 1 = Sunday … 7 = Saturday
          hour: habit.hour,
          minute: habit.minute,
        },
      });
    }
  }
}
