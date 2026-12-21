// Habit tracker: today's habits, check them off, swipe to edit or delete, hold to reorder.
import * as Haptics from 'expo-haptics';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, Linking, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import Swipeable, { type SwipeableMethods } from 'react-native-gesture-handler/ReanimatedSwipeable';
import Animated, { useAnimatedStyle, type SharedValue } from 'react-native-reanimated';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { ConfirmDialog } from './src/ConfirmDialog';
import { HabitEditor, type HabitDraft } from './src/HabitEditor';
import {
  currentStreak,
  DAY_LETTERS,
  dateKey,
  describeDays,
  formatTime,
  isDoneOn,
  isDueOn,
  lastSevenDays,
  newId,
  type Habit,
} from './src/habits';
import { ensurePermission, rescheduleAll } from './src/notifications';
import { ReorderableList } from './src/ReorderableList';
import { loadHabits, saveHabits } from './src/storage';
import { colors } from './src/theme';

/** Height of one row including the gap below it. Every row is this tall so they can be dragged. */
const ROW_HEIGHT = 124;

const buzz = (style: Haptics.ImpactFeedbackStyle) => {
  if (Platform.OS !== 'web') Haptics.impactAsync(style);
};

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <HabitsScreen />
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

function HabitsScreen() {
  const [habits, setHabits] = useState<Habit[] | null>(null);
  const [today, setToday] = useState(() => new Date());
  const [notificationsOn, setNotificationsOn] = useState(true);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editing, setEditing] = useState<Habit | null>(null);
  const [pendingDelete, setPendingDelete] = useState<Habit | null>(null);
  const [dragging, setDragging] = useState(false);
  // Only one row may be swiped open at a time.
  const openRow = useRef<SwipeableMethods | null>(null);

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
      setNotificationsOn(await ensurePermission());
    });
    return () => sub.remove();
  }, []);

  const commit = useCallback(async (next: Habit[], scheduleChanged: boolean) => {
    setHabits(next);
    await saveHabits(next);
    if (scheduleChanged) await rescheduleAll(next);
  }, []);

  const closeOpenRow = () => {
    openRow.current?.close();
    openRow.current = null;
  };

  const toggleDone = (habit: Habit) => {
    if (!habits) return;
    const key = dateKey(today);
    const done = habit.completions.includes(key);
    const completions = done ? habit.completions.filter((k) => k !== key) : [...habit.completions, key];
    if (!done) buzz(Haptics.ImpactFeedbackStyle.Light);
    commit(habits.map((h) => (h.id === habit.id ? { ...h, completions } : h)), false);
  };

  const openCreate = () => {
    closeOpenRow();
    setEditing(null);
    setEditorOpen(true);
  };

  const openEdit = (habit: Habit) => {
    closeOpenRow();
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

  const confirmDelete = () => {
    if (!habits || !pendingDelete) return;
    const id = pendingDelete.id;
    openRow.current = null;
    setPendingDelete(null);
    commit(
      habits.filter((h) => h.id !== id),
      true,
    );
  };

  const cancelDelete = () => {
    setPendingDelete(null);
    closeOpenRow();
  };

  const reorder = (ids: string[]) => {
    if (!habits) return;
    const byId = new Map(habits.map((h) => [h.id, h]));
    commit(
      ids.map((id) => byId.get(id)!).filter(Boolean),
      false,
    );
  };

  const onDragActive = (active: boolean) => {
    setDragging(active);
    if (active) {
      closeOpenRow();
      buzz(Haptics.ImpactFeedbackStyle.Medium);
    }
  };

  const list = habits ?? [];
  const dueToday = list.filter((h) => isDueOn(h, today));
  const doneCount = dueToday.filter((h) => isDoneOn(h, today)).length;
  const dateLabel = today.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <StatusBar style="dark" />
      <ScrollView contentContainerStyle={styles.scroll} scrollEnabled={!dragging}>
        <View style={styles.top}>
          <Text style={styles.date}>{dateLabel}</Text>
          <Text style={styles.title}>Habits</Text>
          {dueToday.length > 0 && (
            <View style={styles.progressWrap}>
              <View style={styles.progressTrack}>
                <View style={[styles.progressFill, { width: `${(doneCount / dueToday.length) * 100}%` }]} />
              </View>
              <Text style={styles.progressText}>
                {doneCount === dueToday.length ? 'All done today' : `${doneCount} of ${dueToday.length} done today`}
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
              Tap the + button to add one. Pick the days and a time, and you'll get a reminder to check it off.
            </Text>
          </View>
        ) : (
          <>
            {list.length > 1 && <Text style={styles.hint}>Hold a habit to move it. Swipe to edit or delete.</Text>}
            <ReorderableList
              data={list}
              keyOf={(h) => h.id}
              rowHeight={ROW_HEIGHT}
              onReorder={reorder}
              onDragActive={onDragActive}
              renderItem={(habit) => (
                <SwipeRow
                  onOpen={(row) => {
                    if (openRow.current && openRow.current !== row) openRow.current.close();
                    openRow.current = row;
                  }}
                  onEdit={() => openEdit(habit)}
                  onDelete={() => setPendingDelete(habit)}
                >
                  <HabitCard habit={habit} today={today} onToggle={() => toggleDone(habit)} />
                </SwipeRow>
              )}
            />
          </>
        )}
      </ScrollView>

      <SafeAreaView edges={['bottom']} style={styles.fabWrap} pointerEvents="box-none">
        <Pressable
          style={({ pressed }) => [styles.fab, pressed && styles.fabPressed]}
          onPress={openCreate}
          accessibilityRole="button"
          accessibilityLabel="Add a habit"
        >
          <View style={styles.plusH} />
          <View style={styles.plusV} />
        </Pressable>
      </SafeAreaView>

      <HabitEditor visible={editorOpen} habit={editing} onSave={saveDraft} onClose={() => setEditorOpen(false)} />

      <ConfirmDialog
        visible={pendingDelete !== null}
        title={`Delete "${pendingDelete?.name ?? ''}"?`}
        message="This removes the habit, its reminders and its check-off history. You can't undo this."
        confirmLabel="Delete"
        onConfirm={confirmDelete}
        onCancel={cancelDelete}
      />
    </SafeAreaView>
  );
}

/**
 * Swipe right-to-left to reveal Edit on the right; swipe left-to-right to reveal Delete on the left.
 */
function SwipeRow({
  children,
  onOpen,
  onEdit,
  onDelete,
}: {
  children: React.ReactNode;
  onOpen: (row: SwipeableMethods) => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const ref = useRef<SwipeableMethods>(null);
  return (
    <Swipeable
      ref={ref}
      friction={1.5}
      leftThreshold={48}
      rightThreshold={48}
      overshootLeft={false}
      overshootRight={false}
      containerStyle={styles.swipeContainer}
      childrenContainerStyle={{ flex: 1 }}
      onSwipeableWillOpen={() => ref.current && onOpen(ref.current)}
      renderLeftActions={(progress) => (
        <SwipeAction progress={progress} side="left" label="Delete" color={colors.danger} onPress={onDelete} />
      )}
      renderRightActions={(progress) => (
        <SwipeAction progress={progress} side="right" label="Edit" color={colors.accent} onPress={onEdit} />
      )}
    >
      {children}
    </Swipeable>
  );
}

/** The coloured button behind a row. Hidden until the row starts moving, so no colour peeks out at the corners. */
function SwipeAction({
  progress,
  label,
  color,
  side,
  onPress,
}: {
  progress: SharedValue<number>;
  label: string;
  color: string;
  /** Which edge of the row the button sits on. The gap goes on the card's side. */
  side: 'left' | 'right';
  onPress: () => void;
}) {
  const style = useAnimatedStyle(() => ({ opacity: progress.value > 0.01 ? 1 : 0 }));
  return (
    <Animated.View style={[styles.action, side === 'left' ? { paddingRight: 8 } : { paddingLeft: 8 }, style]}>
      <Pressable
        style={[styles.actionPill, { backgroundColor: color }]}
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={label}
      >
        <Text style={styles.actionText}>{label}</Text>
      </Pressable>
    </Animated.View>
  );
}

function HabitCard({ habit, today, onToggle }: { habit: Habit; today: Date; onToggle: () => void }) {
  const done = isDoneOn(habit, today);
  const due = isDueOn(habit, today);
  const streak = currentStreak(habit, today);

  return (
    <View style={styles.card}>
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
        <View style={styles.nameRow}>
          <Text style={[styles.name, done && styles.nameDone]} numberOfLines={1}>
            {habit.name}
          </Text>
          {!due && <Text style={styles.notToday}>Not today</Text>}
        </View>
        <Text style={styles.meta} numberOfLines={1}>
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
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  scroll: { paddingHorizontal: 20, paddingBottom: 140 },
  top: { paddingTop: 12, paddingBottom: 8 },
  date: { fontSize: 14, color: colors.muted, fontWeight: '500' },
  title: { fontSize: 34, fontWeight: '700', color: colors.text, marginTop: 2 },
  progressWrap: { marginTop: 14 },
  progressTrack: { height: 8, borderRadius: 4, backgroundColor: colors.line, overflow: 'hidden' },
  progressFill: { height: 8, borderRadius: 4, backgroundColor: colors.accent },
  progressText: { marginTop: 6, fontSize: 13, color: colors.muted },
  banner: { marginTop: 8, padding: 12, borderRadius: 10, backgroundColor: colors.dangerSoft },
  bannerText: { color: colors.danger, fontSize: 14 },
  hint: { fontSize: 12, color: colors.muted, marginTop: 14, marginBottom: 10 },
  // No clipping: when swiped, the whole card keeps its width and slides off the edge of the screen.
  swipeContainer: { flex: 1, overflow: 'visible' },
  action: { width: 104 },
  actionPill: { flex: 1, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  actionText: { color: '#fff', fontSize: 15, fontWeight: '700' },
  card: {
    flex: 1,
    flexDirection: 'row',
    gap: 14,
    backgroundColor: colors.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.line,
    paddingHorizontal: 16,
    paddingVertical: 13,
  },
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
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  name: { flexShrink: 1, fontSize: 17, lineHeight: 22, fontWeight: '600', color: colors.text },
  nameDone: { color: colors.muted, textDecorationLine: 'line-through' },
  notToday: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.muted,
    backgroundColor: colors.bg,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    overflow: 'hidden',
  },
  meta: { fontSize: 13, lineHeight: 18, color: colors.muted, marginTop: 3 },
  week: { flexDirection: 'row', gap: 10, marginTop: 10 },
  weekDay: { alignItems: 'center', gap: 3 },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.line },
  dotDue: { backgroundColor: 'transparent', borderWidth: 1.5, borderColor: colors.accent },
  dotDone: { backgroundColor: colors.accent, borderWidth: 0 },
  weekLetter: { fontSize: 10, lineHeight: 13, color: colors.muted },
  empty: { alignItems: 'center', paddingHorizontal: 30, paddingTop: 120 },
  emptyTitle: { fontSize: 20, fontWeight: '600', color: colors.text },
  emptyText: { fontSize: 15, color: colors.muted, textAlign: 'center', marginTop: 8, lineHeight: 21 },
  fabWrap: { position: 'absolute', right: 0, bottom: 0 },
  fab: {
    width: 62,
    height: 62,
    borderRadius: 31,
    marginRight: 22,
    marginBottom: 22,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0px 6px 16px rgba(46, 107, 230, 0.35)',
  },
  fabPressed: { backgroundColor: colors.accentPressed, transform: [{ scale: 0.96 }] },
  plusH: { position: 'absolute', width: 24, height: 3, borderRadius: 2, backgroundColor: '#fff' },
  plusV: { position: 'absolute', width: 3, height: 24, borderRadius: 2, backgroundColor: '#fff' },
});
