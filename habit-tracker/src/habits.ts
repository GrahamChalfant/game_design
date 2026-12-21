// The habit data model, plus the date maths for "is it due today?" and streaks.

export type Habit = {
  id: string;
  name: string;
  /** Days of the week the habit repeats on, 0 = Sunday … 6 = Saturday (same as Date.getDay()). */
  days: number[];
  /** Reminder time, 24-hour clock, in the phone's local time zone. */
  hour: number;
  minute: number;
  /** Local dates (YYYY-MM-DD) the habit was checked off. */
  completions: string[];
  /** Local date (YYYY-MM-DD) the habit was created; streaks never count before it. */
  createdOn: string;
};

export const DAY_LETTERS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
export const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function dateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function newId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export function isDueOn(habit: Habit, d: Date): boolean {
  return habit.days.includes(d.getDay());
}

export function isDoneOn(habit: Habit, d: Date): boolean {
  return habit.completions.includes(dateKey(d));
}

export function formatTime(hour: number, minute: number): string {
  const h12 = hour % 12 === 0 ? 12 : hour % 12;
  const ampm = hour < 12 ? 'AM' : 'PM';
  return `${h12}:${String(minute).padStart(2, '0')} ${ampm}`;
}

/** "Every day", "Weekdays", "Weekends" or e.g. "Mon, Wed, Fri". */
export function describeDays(days: number[]): string {
  const sorted = [...days].sort((a, b) => a - b);
  const key = sorted.join(',');
  if (key === '0,1,2,3,4,5,6') return 'Every day';
  if (key === '1,2,3,4,5') return 'Weekdays';
  if (key === '0,6') return 'Weekends';
  if (sorted.length === 0) return 'No days';
  return sorted.map((d) => DAY_NAMES[d]).join(', ');
}

/**
 * How many scheduled days in a row the habit has been done, counting back from today.
 * If today is scheduled but not done yet, it doesn't break the streak: there's still time.
 */
export function currentStreak(habit: Habit, today: Date): number {
  if (habit.days.length === 0) return 0;
  const done = new Set(habit.completions);
  let streak = 0;
  const d = new Date(today);
  for (let i = 0; i < 366; i++) {
    const key = dateKey(d);
    if (key < habit.createdOn) break;
    if (isDueOn(habit, d)) {
      if (done.has(key)) streak++;
      else if (i > 0) break;
    }
    d.setDate(d.getDate() - 1);
  }
  return streak;
}

/** The last seven days, oldest first, ending today. */
export function lastSevenDays(today: Date): Date[] {
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(today);
    d.setDate(d.getDate() - (6 - i));
    return d;
  });
}
