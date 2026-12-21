// A small centred "Are you sure?" card. Used before deleting a habit.
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from './theme';

type Props = {
  visible: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
};

export function ConfirmDialog({ visible, title, message, confirmLabel, onConfirm, onCancel }: Props) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <Pressable style={styles.scrim} onPress={onCancel}>
        {/* Swallow taps on the card so they don't count as "tap outside". */}
        <Pressable style={styles.card} onPress={() => {}} accessibilityRole="alert">
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.message}>{message}</Text>
          <View style={styles.buttons}>
            <Pressable style={[styles.button, styles.cancel]} onPress={onCancel}>
              <Text style={styles.cancelText}>Cancel</Text>
            </Pressable>
            <Pressable style={[styles.button, styles.confirm]} onPress={onConfirm}>
              <Text style={styles.confirmText}>{confirmLabel}</Text>
            </Pressable>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  scrim: { flex: 1, backgroundColor: colors.scrim, alignItems: 'center', justifyContent: 'center', padding: 32 },
  card: { width: '100%', maxWidth: 340, backgroundColor: colors.card, borderRadius: 20, padding: 22 },
  title: { fontSize: 18, fontWeight: '700', color: colors.text },
  message: { fontSize: 15, color: colors.muted, marginTop: 8, lineHeight: 21 },
  buttons: { flexDirection: 'row', gap: 10, marginTop: 22 },
  button: { flex: 1, paddingVertical: 13, borderRadius: 12, alignItems: 'center' },
  cancel: { backgroundColor: colors.bg, borderWidth: 1, borderColor: colors.line },
  cancelText: { fontSize: 16, fontWeight: '600', color: colors.text },
  confirm: { backgroundColor: colors.danger },
  confirmText: { fontSize: 16, fontWeight: '600', color: '#fff' },
});
