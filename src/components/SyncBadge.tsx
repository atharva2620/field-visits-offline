import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme/colors';
import { SYNC_LABELS, type SyncStatus } from '../types/visit';

const STYLES: Record<
  SyncStatus,
  { bg: string; fg: string }
> = {
  pending: { bg: colors.pendingSoft, fg: colors.pending },
  syncing: { bg: colors.warningSoft, fg: colors.warning },
  synced: { bg: colors.syncedSoft, fg: colors.synced },
  failed: { bg: colors.dangerSoft, fg: colors.danger },
};

export function SyncBadge({ status }: { status: SyncStatus }) {
  const tone = STYLES[status];

  return (
    <View style={[styles.badge, { backgroundColor: tone.bg }]}>
      <Text style={[styles.text, { color: tone.fg }]}>{SYNC_LABELS[status]}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  text: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
});
