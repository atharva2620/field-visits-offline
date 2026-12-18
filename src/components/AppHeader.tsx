import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme/colors';
import { fonts } from '../theme/typography';
import { MotionLoader } from './MotionLoader';

type Props = {
  agentName: string;
  isOnline: boolean;
  isSyncing: boolean;
  unsyncedCount: number;
  forceOffline: boolean;
  onRetrySync: () => void;
};

export function AppHeader({
  agentName,
  isOnline,
  isSyncing,
  unsyncedCount,
  forceOffline,
  onRetrySync,
}: Props) {
  const offline = forceOffline || !isOnline;
  const needsRetry = unsyncedCount > 0 && !forceOffline;

  return (
    <View style={styles.wrap}>
      <View style={styles.topRow}>
        <View style={styles.brandBlock}>
          <Text style={styles.logo}>
            <Text style={styles.logoAccent}>ID8</Text>
            <Text style={styles.logoBrace}>{' {'}</Text>
            <Text style={styles.logoWord}>FIELD</Text>
            <Text style={styles.logoBrace}>{'}'}</Text>
          </Text>
          <Text style={styles.welcome}>Welcome, {agentName}</Text>
        </View>

        <View
          style={[
            styles.pill,
            offline ? styles.pillOffline : styles.pillOnline,
          ]}
        >
          <View
            style={[
              styles.dot,
              { backgroundColor: offline ? colors.offline : colors.synced },
            ]}
          />
          <Text
            style={[
              styles.pillText,
              { color: offline ? colors.offline : colors.synced },
            ]}
          >
            {forceOffline ? 'Demo offline' : isOnline ? 'Online' : 'No signal'}
          </Text>
        </View>
      </View>

      <View style={styles.syncRow}>
        <View style={styles.syncCopy}>
          <Text style={styles.syncTitle}>
            {isSyncing
              ? 'Uploading visits…'
              : unsyncedCount > 0
                ? `${unsyncedCount} visit${unsyncedCount === 1 ? '' : 's'} not synced yet`
                : 'All visits are synced'}
          </Text>
          <Text style={styles.syncHint}>
            Saved on this phone first. Use Retry here, or open Sync below.
          </Text>
        </View>

        <Pressable
          style={[
            styles.retryBtn,
            (!needsRetry && !isSyncing) || forceOffline
              ? styles.retryBtnIdle
              : styles.retryBtnActive,
          ]}
          onPress={onRetrySync}
          disabled={isSyncing || forceOffline || unsyncedCount === 0}
          accessibilityRole="button"
          accessibilityLabel="Retry sync"
        >
          {isSyncing ? (
            <MotionLoader kind="sync" size={20} color={colors.white} />
          ) : (
            <Text
              style={[
                styles.retryText,
                unsyncedCount === 0 || forceOffline
                  ? styles.retryTextIdle
                  : null,
              ]}
            >
              Retry
            </Text>
          )}
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 12,
    gap: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
    backgroundColor: colors.bg,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
  },
  brandBlock: {
    flex: 1,
    gap: 4,
  },
  logo: {
    fontSize: 12,
    letterSpacing: 0.5,
  },
  logoAccent: {
    color: colors.accent,
    fontFamily: fonts.bodyBold,
  },
  logoBrace: {
    color: colors.accent,
    fontFamily: fonts.bodyBold,
  },
  logoWord: {
    color: colors.ink,
    fontFamily: fonts.bodySemi,
  },
  welcome: {
    color: colors.ink,
    fontSize: 20,
    fontFamily: fonts.display,
    letterSpacing: -0.4,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  pillOnline: {
    backgroundColor: colors.syncedSoft,
    borderColor: 'rgba(61, 220, 151, 0.28)',
  },
  pillOffline: {
    backgroundColor: colors.offlineSoft,
    borderColor: 'rgba(255, 138, 92, 0.28)',
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  pillText: {
    fontSize: 11,
    fontFamily: fonts.bodyBold,
  },
  syncRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  syncCopy: {
    flex: 1,
    gap: 2,
  },
  syncTitle: {
    color: colors.ink,
    fontSize: 13,
    fontFamily: fonts.bodyBold,
  },
  syncHint: {
    color: colors.muted,
    fontSize: 11,
    fontFamily: fonts.bodyRegular,
    lineHeight: 16,
  },
  retryBtn: {
    minWidth: 72,
    height: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 14,
  },
  retryBtnActive: {
    backgroundColor: colors.accent,
  },
  retryBtnIdle: {
    backgroundColor: colors.surfaceMuted,
    borderWidth: 1,
    borderColor: colors.line,
  },
  retryText: {
    color: colors.white,
    fontFamily: fonts.bodyBold,
    fontSize: 13,
  },
  retryTextIdle: {
    color: colors.faint,
  },
});
