// Habit tracker: today's habits up top, check them off, tap one to edit it.
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { AppState, FlatList, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { HabitEditor, type HabitDraft } from './src/HabitEditor';
import {
  currentStreak,
  dateKey,
  describeDays,
  formatTime,
  isDoneOn,
  isDueOn,
  lastSevenDays,
  newId,
  DAY_LETTERS,
  type Habit,
} from './src/habits';
import { ensurePermission, rescheduleAll } from './src/notifications';
import { loadHabits, saveHabits } from './src/storage';
import { colors } from './src/theme';

type Row = { kind: 'header'; title: string } | { kind: 'habit'; habit: Habit };

export default function App() {
  return (
    <SafeAreaProvider>
      <HabitsScreen />
    </SafeAreaProvider>
  );
}

function HabitsScreen() {
  const [habits, setHabits] = useState<Habit[] | null>(null);
  const [today, setToday] = useState(() => new Date());
  const [notificationsOn, setNotificationsOn] = useState(true);
  const [editing, setEditing] = useState<Habit | null>(null);
  const [editorOpen, setEditorOpen] = useState(false);

  // Load saved habits and make sure the phone's reminders match them.
  useEffect(() => {
    (async () => {
      const saved = await loadHabits();
      setHabits(saved);
      const allowed = await ensurePermission();
      setNotificationsOn(allowed);
      if (allowed) await rescheduleAll(saved);
    })();
  }, []);

  // Coming back to the app on a new day should show the new day.
  useEffect(() => {
    const sub = AppState.addEventListener('change', async (state) => {
      if (state !== 'active') return;
      setToday(new Date());
      const allowed = await ensurePermission();
      setNotificationsOn(allowed);
    });
    return () => sub.remove();
  }, []);

  const commit = useCallback(async (next: Habit[], scheduleChanged: boolean) => {
    setHabits(next);
    await saveHabits(next);
    if (scheduleChanged) await rescheduleAll(next);
  }, []);

  const toggleDone = (habit: Habit) => {
    if (!habits) return;
    const key = dateKey(today);
    const completions = habit.completions.includes(key)
      ? habit.completions.filter((k) => k !== key)
      : [...habit.completions, key];
    commit(habits.map((h) => (h.id === habit.id ? { ...h, completions } : h)), false);
  };

  const openNew = () => {
    setEditing(null);
    setEditorOpen(true);
  };

  const openEdit = (habit: Habit) => {
    setEditing(habit);
    setEditorOpen(true);
  };

  const saveDraft = (draft: HabitDraft) => {
    if (!habits) return;
    const next = editing
      ? habits.map((h) => (h.id === editing.id ? { ...h, ...draft } : h))
      : [...habits, { ...draft, id: newId(), completions: [], createdOn: dateKey(today) }];
    setEditorOpen(false);
    commit(next, true);
  };

  const deleteEditing = () => {
    if (!habits || !editing) return;
    setEditorOpen(false);
    commit(
      habits.filter((h) => h.id !== editing.id),
      true,
    );
  };

  const byTime = (a: Habit, b: Habit) => a.hour * 60 + a.minute - (b.hour * 60 + b.minute);
  const dueToday = useMemo(() => (habits ?? []).filter((h) => isDueOn(h, today)).sort(byTime), [habits, today]);
  const notToday = useMemo(() => (habits ?? []).filter((h) => !isDueOn(h, today)).sort(byTime), [habits, today]);
  const doneCount = dueToday.filter((h) => isDoneOn(h, today)).length;

  const rows: Row[] = [
    ...(dueToday.length ? [{ kind: 'header', title: 'Today' } as Row] : []),
    ...dueToday.map((habit): Row => ({ kind: 'habit', habit })),
    ...(notToday.length ? [{ kind: 'header', title: 'Other days' } as Row] : []),
    ...notToday.map((habit): Row => ({ kind: 'habit', habit })),
  ];

  const dateLabel = today.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <StatusBar style="dark" />
      <View style={styles.top}>
        <Text style={styles.date}>{dateLabel}</Text>
        <Text style={styles.title}>Habits</Text>
        {dueToday.length > 0 && (
          <View style={styles.progressWrap}>
            <View style={styles.progressTrack}>
              <View style={[styles.progressFill, { width: `${(doneCount / dueToday.length) * 100}%` }]} />
            </View>
            <Text style={styles.progressText}>
              {doneCount === dueToday.length ? 'All done today' : `${doneCount} of ${dueToday.length} done`}
            </Text>
          </View>
        )}
      </View>

      {!notificationsOn && (
        <Pressable style={styles.banner} onPress={() => Linking.openSettings()}>
          <Text style={styles.bannerText}>Notifications are off, so you won't get reminders. Tap to open Settings.</Text>
        </Pressable>
      )}

      {habits !== null && habits.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyTitle}>No habits yet</Text>
          <Text style={styles.emptyText}>
            Add one, pick the days and a time, and you'll get a reminder to check it off.
          </Text>
        </View>
      ) : (
        <FlatList
          data={rows}
          keyExtractor={(r) => (r.kind === 'header' ? `h-${r.title}` : r.habit.id)}
          contentContainerStyle={styles.list}
          renderItem={({ item }) =>
            item.kind === 'header' ? (
              <Text style={styles.section}>{item.title}</Text>
            ) : (
              <HabitRow
                habit={item.habit}
                today={today}
                onToggle={() => toggleDone(item.habit)}
                onPress={() => openEdit(item.habit)}
              />
            )
          }
        />
      )}

      <SafeAreaView edges={['bottom']} style={styles.fabWrap} pointerEvents="box-none">
        <Pressable style={styles.fab} onPress={openNew} accessibilityLabel="Add a habit">
          <Text style={styles.fabText}>+  New habit</Text>
        </Pressable>
      </SafeAreaView>

      <HabitEditor
        visible={editorOpen}
        habit={editing}
        onSave={saveDraft}
        onDelete={deleteEditing}
        onClose={() => setEditorOpen(false)}
      />
    </SafeAreaView>
  );
}

function HabitRow({
  habit,
  today,
  onToggle,
  onPress,
}: {
  habit: Habit;
  today: Date;
  onToggle: () => void;
  onPress: () => void;
}) {
  const done = isDoneOn(habit, today);
  const due = isDueOn(habit, today);
  const streak = currentStreak(habit, today);

  return (
    <Pressable style={[styles.card, !due && styles.cardOff]} onPress={onPress}>
      <Pressable
        onPress={onToggle}
        hitSlop={10}
        style={[styles.check, done && styles.checkOn]}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: done }}
        accessibilityLabel={`Mark ${habit.name} done today`}
      >
        {done && <Text style={styles.checkMark}>✓</Text>}
      </Pressable>

      <View style={{ flex: 1 }}>
        <Text style={[styles.name, done && styles.nameDone]} numberOfLines={2}>
          {habit.name}
        </Text>
        <Text style={styles.meta}>
          {formatTime(habit.hour, habit.minute)} · {describeDays(habit.days)}
          {streak > 1 ? `  ·  ${streak} in a row` : ''}
        </Text>
        <View style={styles.week}>
          {lastSevenDays(today).map((d) => {
            const dDue = isDueOn(habit, d);
            const dDone = isDoneOn(habit, d);
            return (
              <View key={dateKey(d)} style={styles.weekDay}>
                <View style={[styles.dot, dDue && styles.dotDue, dDone && styles.dotDone]} />
                <Text style={styles.weekLetter}>{DAY_LETTERS[d.getDay()]}</Text>
              </View>
            );
          })}
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  top: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 8 },
  date: { fontSize: 14, color: colors.muted, fontWeight: '500' },
  title: { fontSize: 34, fontWeight: '700', color: colors.text, marginTop: 2 },
  progressWrap: { marginTop: 14 },
  progressTrack: { height: 8, borderRadius: 4, backgroundColor: colors.line, overflow: 'hidden' },
  progressFill: { height: 8, borderRadius: 4, backgroundColor: colors.accent },
  progressText: { marginTop: 6, fontSize: 13, color: colors.muted },
  banner: { marginHorizontal: 20, marginTop: 8, padding: 12, borderRadius: 10, backgroundColor: '#FBE9E5' },
  bannerText: { color: colors.danger, fontSize: 14 },
  list: { paddingHorizontal: 20, paddingBottom: 120 },
  section: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.muted,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginTop: 20,
    marginBottom: 10,
  },
  card: {
    flexDirection: 'row',
    gap: 14,
    backgroundColor: colors.card,
    borderRadius: 14,
    padding: 16,
    marginBottom: 10,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
  },
  cardOff: { opacity: 0.6 },
  check: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 2,
    borderColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  checkOn: { backgroundColor: colors.accent },
  checkMark: { color: '#fff', fontSize: 17, fontWeight: '700' },
  name: { fontSize: 17, fontWeight: '600', color: colors.text },
  nameDone: { color: colors.muted, textDecorationLine: 'line-through' },
  meta: { fontSize: 13, color: colors.muted, marginTop: 3 },
  week: { flexDirection: 'row', gap: 10, marginTop: 10 },
  weekDay: { alignItems: 'center', gap: 3 },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.line },
  dotDue: { backgroundColor: 'transparent', borderWidth: 1.5, borderColor: colors.accent },
  dotDone: { backgroundColor: colors.accent, borderWidth: 0 },
  weekLetter: { fontSize: 10, color: colors.muted },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 40, paddingBottom: 80 },
  emptyTitle: { fontSize: 20, fontWeight: '600', color: colors.text },
  emptyText: { fontSize: 15, color: colors.muted, textAlign: 'center', marginTop: 8, lineHeight: 21 },
  fabWrap: { position: 'absolute', left: 0, right: 0, bottom: 0, alignItems: 'center' },
  fab: {
    marginBottom: 16,
    backgroundColor: colors.accent,
    paddingHorizontal: 24,
    paddingVertical: 15,
    borderRadius: 28,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  fabText: { color: '#fff', fontSize: 17, fontWeight: '600' },
});
