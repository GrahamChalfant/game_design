// The create / edit screen: name, which days, what time.
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { DAY_LETTERS, describeDays, formatTime, type Habit } from './habits';
import { colors } from './theme';
import { TimeField } from './TimeField';

export type HabitDraft = Pick<Habit, 'name' | 'days' | 'hour' | 'minute'>;

type Props = {
  visible: boolean;
  /** The habit being edited, or null when creating a new one. */
  habit: Habit | null;
  onSave: (draft: HabitDraft) => void;
  onClose: () => void;
};

const PRESETS: { label: string; days: number[] }[] = [
  { label: 'Every day', days: [0, 1, 2, 3, 4, 5, 6] },
  { label: 'Weekdays', days: [1, 2, 3, 4, 5] },
  { label: 'Weekends', days: [0, 6] },
];

export function HabitEditor(props: Props) {
  return (
    <Modal visible={props.visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={props.onClose}>
      {/* Keyed so the form starts fresh each time it opens. */}
      {props.visible && <EditorForm key={props.habit?.id ?? 'new'} {...props} />}
    </Modal>
  );
}

function EditorForm({ habit, onSave, onClose }: Props) {
  const [name, setName] = useState(habit?.name ?? '');
  const [days, setDays] = useState<number[]>(habit?.days ?? [0, 1, 2, 3, 4, 5, 6]);
  const [hour, setHour] = useState(habit?.hour ?? 8);
  const [minute, setMinute] = useState(habit?.minute ?? 0);

  const toggleDay = (d: number) =>
    setDays((cur) => (cur.includes(d) ? cur.filter((x) => x !== d) : [...cur, d].sort((a, b) => a - b)));

  const canSave = name.trim().length > 0 && days.length > 0;
  const save = () => canSave && onSave({ name: name.trim(), days, hour, minute });

  return (
    <SafeAreaView style={styles.sheet} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <Pressable onPress={onClose} hitSlop={12} accessibilityRole="button">
          <Text style={styles.headerLink}>Cancel</Text>
        </Pressable>
        <Text style={styles.headerTitle}>{habit ? 'Edit habit' : 'New habit'}</Text>
        <Pressable onPress={save} disabled={!canSave} hitSlop={12} accessibilityRole="button">
          <Text style={[styles.headerLink, styles.headerSave, !canSave && styles.disabled]}>Save</Text>
        </Pressable>
      </View>

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
          <Text style={styles.label}>Habit</Text>
          <TextInput
            style={styles.input}
            value={name}
            onChangeText={setName}
            placeholder="e.g. Stretch for 10 minutes"
            placeholderTextColor={colors.muted}
            autoFocus={!habit}
            returnKeyType="done"
            onSubmitEditing={save}
            maxLength={40}
          />

          <Text style={styles.label}>Repeat on</Text>
          <View style={styles.dayRow}>
            {DAY_LETTERS.map((letter, d) => {
              const on = days.includes(d);
              return (
                <Pressable
                  key={d}
                  onPress={() => toggleDay(d)}
                  style={[styles.dayChip, on && styles.dayChipOn]}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: on }}
                >
                  <Text style={[styles.dayChipText, on && styles.dayChipTextOn]}>{letter}</Text>
                </Pressable>
              );
            })}
          </View>
          <View style={styles.presetRow}>
            {PRESETS.map((p) => (
              <Pressable key={p.label} onPress={() => setDays(p.days)} style={styles.preset}>
                <Text style={styles.presetText}>{p.label}</Text>
              </Pressable>
            ))}
          </View>
          {days.length === 0 && <Text style={styles.warning}>Pick at least one day.</Text>}

          <Text style={styles.label}>Remind me at</Text>
          <TimeField
            hour={hour}
            minute={minute}
            onChange={(h, m) => {
              setHour(h);
              setMinute(m);
            }}
          />

          {days.length > 0 && (
            <Text style={styles.summary}>
              You'll get a reminder {describeDays(days).toLowerCase() === 'every day' ? 'every day' : `on ${describeDays(days)}`} at{' '}
              {formatTime(hour, minute)}.
            </Text>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  sheet: { flex: 1, backgroundColor: colors.bg },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.line,
    backgroundColor: colors.card,
  },
  headerTitle: { fontSize: 17, fontWeight: '600', color: colors.text },
  headerLink: { fontSize: 17, color: colors.accent },
  headerSave: { fontWeight: '700' },
  disabled: { opacity: 0.35 },
  body: { padding: 20, paddingBottom: 60 },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.muted,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginTop: 24,
    marginBottom: 10,
  },
  input: {
    backgroundColor: colors.card,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 17,
    color: colors.text,
    borderWidth: 1,
    borderColor: colors.line,
  },
  dayRow: { flexDirection: 'row', justifyContent: 'space-between' },
  dayChip: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.line,
  },
  dayChipOn: { backgroundColor: colors.accent, borderColor: colors.accent },
  dayChipText: { fontSize: 15, fontWeight: '600', color: colors.muted },
  dayChipTextOn: { color: '#fff' },
  presetRow: { flexDirection: 'row', gap: 8, marginTop: 12 },
  preset: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 14, backgroundColor: colors.accentSoft },
  presetText: { fontSize: 13, color: colors.accent, fontWeight: '600' },
  warning: { marginTop: 8, color: colors.danger, fontSize: 13 },
  summary: { marginTop: 24, fontSize: 14, color: colors.muted, lineHeight: 20 },
});
