// Browser version of the time picker: the browser's own time input.
import { colors } from './theme';

type Props = { hour: number; minute: number; onChange: (hour: number, minute: number) => void };

const pad = (n: number) => String(n).padStart(2, '0');

export function TimeField({ hour, minute, onChange }: Props) {
  return (
    <input
      type="time"
      aria-label="Reminder time"
      value={`${pad(hour)}:${pad(minute)}`}
      onChange={(e) => {
        const [h, m] = e.target.value.split(':').map(Number);
        if (!Number.isNaN(h) && !Number.isNaN(m)) onChange(h, m);
      }}
      style={{
        fontFamily: '-apple-system, system-ui, "Segoe UI", Roboto, sans-serif',
        fontSize: 17,
        color: colors.text,
        background: colors.card,
        border: `1px solid ${colors.line}`,
        borderRadius: 12,
        padding: '13px 16px',
      }}
    />
  );
}
