// Time picker for iPhone (spinning wheel) and Android (clock dialog).
// TimeField.web.tsx is used instead when running in a browser.
import DateTimePicker from '@react-native-community/datetimepicker';
import { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text } from 'react-native';
import { formatTime } from './habits';
import { colors } from './theme';

type Props = { hour: number; minute: number; onChange: (hour: number, minute: number) => void };

export function TimeField({ hour, minute, onChange }: Props) {
  const [showAndroid, setShowAndroid] = useState(false);
  const value = new Date();
  value.setHours(hour, minute, 0, 0);

  if (Platform.OS === 'ios') {
    return (
      <DateTimePicker
        mode="time"
        display="spinner"
        value={value}
        onValueChange={(_, d) => onChange(d.getHours(), d.getMinutes())}
        style={{ alignSelf: 'stretch' }}
      />
    );
  }
  return (
    <>
      <Pressable style={styles.field} onPress={() => setShowAndroid(true)}>
        <Text style={styles.text}>{formatTime(hour, minute)}</Text>
      </Pressable>
      {showAndroid && (
        <DateTimePicker
          mode="time"
          value={value}
          onValueChange={(_, d) => {
            setShowAndroid(false);
            onChange(d.getHours(), d.getMinutes());
          }}
          onDismiss={() => setShowAndroid(false)}
        />
      )}
    </>
  );
}

const styles = StyleSheet.create({
  field: {
    backgroundColor: colors.card,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: colors.line,
  },
  text: { fontSize: 17, color: colors.text },
});
