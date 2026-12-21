// A list you can reorder by pressing and holding a row, then dragging it.
// The held row lifts (grows slightly, casts a bigger shadow) and follows your finger;
// the other rows slide out of its way. Rows must all be the same height.
import { useEffect, type ReactNode } from 'react';
import { View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, {
  useAnimatedReaction,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

const HOLD_MS = 350;

type Positions = Record<string, number>;

function toPositions(keys: string[]): Positions {
  const p: Positions = {};
  keys.forEach((k, i) => (p[k] = i));
  return p;
}

type Props<T> = {
  data: T[];
  keyOf: (item: T) => string;
  rowHeight: number;
  renderItem: (item: T) => ReactNode;
  /** Called once, when a drag ends, with the keys in their new order. */
  onReorder: (keys: string[]) => void;
  /** True when a row is lifted, false when it's dropped (e.g. to pause scrolling, buzz). */
  onDragActive?: (active: boolean) => void;
};

export function ReorderableList<T>({ data, keyOf, rowHeight, renderItem, onReorder, onDragActive }: Props<T>) {
  const keys = data.map(keyOf);
  const positions = useSharedValue<Positions>(toPositions(keys));
  const count = useSharedValue(keys.length);
  const keySignature = keys.join('|');

  useEffect(() => {
    positions.value = toPositions(keys);
    count.value = keys.length;
    // keySignature captures every change to keys.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [keySignature]);

  return (
    <View style={{ height: keys.length * rowHeight }}>
      {data.map((item, index) => {
        const id = keyOf(item);
        return (
          <DraggableRow
            key={id}
            id={id}
            index={index}
            rowHeight={rowHeight}
            positions={positions}
            count={count}
            onReorder={onReorder}
            onDragActive={onDragActive}
          >
            {renderItem(item)}
          </DraggableRow>
        );
      })}
    </View>
  );
}

function DraggableRow({
  id,
  index,
  rowHeight,
  positions,
  count,
  onReorder,
  onDragActive,
  children,
}: {
  id: string;
  index: number;
  rowHeight: number;
  positions: SharedValue<Positions>;
  count: SharedValue<number>;
  onReorder: (keys: string[]) => void;
  onDragActive?: (active: boolean) => void;
  children: ReactNode;
}) {
  const top = useSharedValue(index * rowHeight);
  const startTop = useSharedValue(0);
  const startIndex = useSharedValue(0);
  const dragging = useSharedValue(false);

  // When another row moves this one's slot, slide to the new slot.
  useAnimatedReaction(
    () => positions.value[id] ?? index,
    (pos) => {
      if (!dragging.value) top.value = withSpring(pos * rowHeight, { damping: 22, stiffness: 260 });
    },
  );

  const finish = (moved: boolean, order: string[]) => {
    onDragActive?.(false);
    if (moved) onReorder(order);
  };
  const begin = () => onDragActive?.(true);

  const pan = usePanGesture({
    activateAfterLongPress: HOLD_MS,
    onActivate: () => {
      'worklet';
      dragging.value = true;
      startTop.value = top.value;
      startIndex.value = positions.value[id] ?? index;
      scheduleOnRN(begin);
    },
    onUpdate: (e) => {
      'worklet';
      const maxTop = (count.value - 1) * rowHeight;
      top.value = Math.min(Math.max(startTop.value + e.translationY, -rowHeight * 0.3), maxTop + rowHeight * 0.3);
      const target = Math.min(Math.max(Math.round(top.value / rowHeight), 0), count.value - 1);
      const current = positions.value[id];
      if (target !== current) {
        // Move this row to `target` and shift everything in between by one.
        const order = Object.keys(positions.value).sort((a, b) => positions.value[a] - positions.value[b]);
        order.splice(current, 1);
        order.splice(target, 0, id);
        const next: Positions = {};
        order.forEach((k, i) => (next[k] = i));
        positions.value = next;
      }
    },
    onFinalize: () => {
      'worklet';
      if (!dragging.value) return;
      dragging.value = false;
      const pos = positions.value[id];
      top.value = withSpring(pos * rowHeight, { damping: 22, stiffness: 260 });
      const order = Object.keys(positions.value).sort((a, b) => positions.value[a] - positions.value[b]);
      scheduleOnRN(finish, pos !== startIndex.value, order);
    },
  });

  const style = useAnimatedStyle(() => ({
    top: top.value,
    zIndex: dragging.value ? 100 : 1,
    transform: [{ scale: withSpring(dragging.value ? 1.04 : 1, { damping: 18, stiffness: 300 }) }],
    opacity: withTiming(dragging.value ? 0.97 : 1, { duration: 120 }),
    // Shadow only while lifted; at rest it would linger behind a row that's swiped aside.
    boxShadow: dragging.value ? '0px 14px 28px rgba(15, 27, 45, 0.20)' : 'none',
  }));

  return (
    <GestureDetector gesture={pan}>
      <Animated.View style={[{ position: 'absolute', left: 0, right: 0, height: rowHeight - 12, borderRadius: 16 }, style]}>
        {children}
      </Animated.View>
    </GestureDetector>
  );
}
