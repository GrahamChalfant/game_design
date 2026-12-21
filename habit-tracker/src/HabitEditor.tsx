// The add / edit sheet: name, which days, what time.
import DateTimePicker from '@react-native-community/datetimepicker';
import { useState } from 'react';
import {
  Alert,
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
import { DAY_LETTERS, formatTime, type Habit } from './habits';
import { colors } from './theme';

export type HabitDraft = Pick<Habit, 'name' | 'days' | 'hour' | 'minute'>;

type Props = {
  visible: boolean;
  /** The habit being edited, or null when adding a new one. */
  habit: Habit | null;
  onSave: (draft: HabitDraft) => void;
  onDelete: () => void;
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
      {/* Keyed so the form resets each time it opens. */}
      {props.visible && <EditorForm key={props.habit?.id ?? 'new'} {...props} />}
    </Modal>
  );
}

function EditorForm({ habit, onSave, onDelete, onClose }: Props) {
  const [name, setName] = useState(habit?.name ?? '');
  const [days, setDays] = useState<number[]>(habit?.days ?? [0, 1, 2, 3, 4, 5, 6]);
  const [hour, setHour] = useState(habit?.hour ?? 8);
  const [minute, setMinute] = useState(habit?.minute ?? 0);
  const [showAndroidPicker, setShowAndroidPicker] = useState(false);

  const pickerValue = new Date();
  pickerValue.setHours(hour, minute, 0, 0);

  const toggleDay = (d: number) =>
    setDays((cur) => (cur.includes(d) ? cur.filter((x) => x !== d) : [...cur, d].sort((a, b) => a - b)));

  const setTime = (date: Date) => {
    setHour(date.getHours());
    setMinute(date.getMinutes());
  };

  const canSave = name.trim().length > 0 && days.length > 0;

  const save = () => {
    if (!canSave) return;
    onSave({ name: name.trim(), days, hour, minute });
  };

  const confirmDelete = () =>
    Alert.alert('Delete habit?', `"${habit?.name}" and its history will be removed.`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: onDelete },
    ]);

  return (
    <SafeAreaView style={styles.sheet} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <Pressable onPress={onClose} hitSlop={12}>
          <Text style={styles.headerLink}>Cancel</Text>
        </Pressable>
        <Text style={styles.headerTitle}>{habit ? 'Edit habit' : 'New habit'}</Text>
        <Pressable onPress={save} disabled={!canSave} hitSlop={12}>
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
            maxLength={60}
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
          {Platform.OS === 'ios' ? (
            <DateTimePicker
              mode="time"
              display="spinner"
              value={pickerValue}
              onValueChange={(_, date) => setTime(date)}
              style={styles.iosPicker}
            />
          ) : (
            <>
              <Pressable style={styles.input} onPress={() => setShowAndroidPicker(true)}>
                <Text style={styles.timeText}>{formatTime(hour, minute)}</Text>
              </Pressable>
              {showAndroidPicker && (
                <DateTimePicker
                  mode="time"
                  value={pickerValue}
                  onValueChange={(_, date) => {
                    setShowAndroidPicker(false);
                    setTime(date);
                  }}
                  onDismiss={() => setShowAndroidPicker(false)}
                />
              )}
            </>
          )}

          {habit && (
            <Pressable onPress={confirmDelete} style={styles.deleteButton}>
              <Text style={styles.deleteText}>Delete habit</Text>
            </Pressable>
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
  },
  headerTitle: { fontSize: 17, fontWeight: '600', color: colors.text },
  headerLink: { fontSize: 17, color: colors.accent },
  headerSave: { fontWeight: '600' },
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
    borderWidth: StyleSheet.hairlineWidth,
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
  iosPicker: { alignSelf: 'stretch' },
  timeText: { fontSize: 17, color: colors.text },
  deleteButton: { marginTop: 40, alignItems: 'center', paddingVertical: 14 },
  deleteText: { color: colors.danger, fontSize: 17 },
});
