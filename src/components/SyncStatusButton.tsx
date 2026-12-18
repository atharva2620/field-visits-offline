import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme/colors';
import { fonts } from '../theme/typography';
import { SYNC_LABELS, type SyncStatus } from '../types/visit';
import { MotionLoader } from './MotionLoader';
import { SyncIcon } from './NavIcons';

const STYLES: Record<
  SyncStatus,
  { bg: string; fg: string; border: string }
> = {
  pending: {
    bg: colors.pendingSoft,
    fg: colors.pending,
    border: 'rgba(232, 165, 75, 0.4)',
  },
  syncing: {
    bg: colors.warningSoft,
    fg: colors.warning,
    border: 'rgba(255, 184, 77, 0.45)',
  },
  synced: {
    bg: colors.syncedSoft,
    fg: colors.synced,
    border: 'rgba(61, 220, 151, 0.4)',
  },
  failed: {
    bg: colors.dangerSoft,
    fg: colors.danger,
    border: 'rgba(255, 92, 122, 0.4)',
  },
};

type Props = {
  status: SyncStatus;
  onPress?: () => void;
};

/** Compact sync control for the shop-name row (button, not plain text). */
export function SyncStatusButton({ status, onPress }: Props) {
  const tone = STYLES[status];

  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole="button"
      accessibilityLabel={`Sync status: ${SYNC_LABELS[status]}`}
      style={({ pressed }) => [
        styles.btn,
        {
          backgroundColor: tone.bg,
          borderColor: tone.border,
        },
        pressed && onPress ? styles.pressed : null,
      ]}
      hitSlop={6}
    >
      {status === 'syncing' ? (
        <MotionLoader kind="sync" size={14} color={tone.fg} />
      ) : status === 'synced' ? (
        <View style={[styles.check, { borderColor: tone.fg }]}>
          <View style={[styles.checkDot, { backgroundColor: tone.fg }]} />
        </View>
      ) : (
        <SyncIcon size={13} color={tone.fg} />
      )}
      <Text style={[styles.label, { color: tone.fg }]} numberOfLines={1}>
        {SYNC_LABELS[status]}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
    flexShrink: 0,
    maxWidth: 108,
  },
  pressed: {
    opacity: 0.85,
  },
  label: {
    fontSize: 10,
    fontFamily: fonts.bodyBold,
    letterSpacing: 0.15,
  },
  check: {
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
  },
});
