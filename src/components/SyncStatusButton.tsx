import { Pressable, StyleSheet, View } from 'react-native';
import { colors } from '../theme/colors';
import { SYNC_LABELS, type SyncStatus } from '../types/visit';
import { MotionLoader } from './MotionLoader';
import { SyncIcon } from './NavIcons';

const TONE: Record<SyncStatus, string> = {
  pending: colors.pending,
  syncing: colors.warning,
  synced: colors.synced,
  failed: colors.danger,
};

type Props = {
  status: SyncStatus;
  onPress?: () => void;
  size?: number;
};

/**
 * Icon-only sync status — sits inline beside the shop name
 * (no “Synced” label).
 */
export function SyncStatusButton({ status, onPress, size = 18 }: Props) {
  const tone = TONE[status];

  const icon =
    status === 'syncing' ? (
      <MotionLoader kind="sync" size={size} color={tone} />
    ) : status === 'synced' ? (
      <View
        style={[
          styles.check,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            borderColor: tone,
          },
        ]}
      >
        <View
          style={[
            styles.checkDot,
            {
              width: size * 0.36,
              height: size * 0.36,
              borderRadius: size,
              backgroundColor: tone,
            },
          ]}
        />
      </View>
    ) : (
      <SyncIcon size={size - 2} color={tone} />
    );

  if (!onPress) {
    return (
      <View
        style={styles.wrap}
        accessibilityRole="image"
        accessibilityLabel={`Sync status: ${SYNC_LABELS[status]}`}
      >
        {icon}
      </View>
    );
  }

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Sync status: ${SYNC_LABELS[status]}`}
      style={({ pressed }) => [styles.wrap, pressed && styles.pressed]}
      hitSlop={8}
    >
      {icon}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 6,
    marginTop: 2,
  },
  pressed: {
    opacity: 0.75,
  },
  check: {
    borderWidth: 1.8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkDot: {},
});
