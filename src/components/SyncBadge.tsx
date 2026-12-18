import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme/colors';
import { fonts } from '../theme/typography';
import { SYNC_LABELS, type SyncStatus } from '../types/visit';
import { MotionLoader } from './MotionLoader';

const STYLES: Record<SyncStatus, { bg: string; fg: string; dot: string }> = {
  pending: { bg: colors.pendingSoft, fg: colors.pending, dot: colors.pending },
  syncing: { bg: colors.warningSoft, fg: colors.warning, dot: colors.warning },
  synced: { bg: colors.syncedSoft, fg: colors.synced, dot: colors.synced },
  failed: { bg: colors.dangerSoft, fg: colors.danger, dot: colors.danger },
};

export function SyncBadge({ status }: { status: SyncStatus }) {
  const tone = STYLES[status];

  return (
    <View style={[styles.badge, { backgroundColor: tone.bg }]}>
      {status === 'syncing' ? (
        <MotionLoader kind="sync" size={16} color={tone.fg} />
      ) : (
        <View style={[styles.dot, { backgroundColor: tone.dot }]} />
      )}
      <Text style={[styles.text, { color: tone.fg }]}>{SYNC_LABELS[status]}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
    flexShrink: 0,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  text: {
    fontSize: 10,
    fontFamily: fonts.bodyBold,
    letterSpacing: 0.2,
  },
});
