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
  const showAction = isSyncing || (unsyncedCount > 0 && !forceOffline);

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

        <View style={styles.statusStack}>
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

          {!showAction && !offline ? (
            <Text style={styles.quietSync}>Synced</Text>
          ) : null}
        </View>
      </View>

      {showAction ? (
        <Pressable
          style={[
            styles.actionChip,
            isSyncing ? styles.actionChipSyncing : styles.actionChipNeed,
          ]}
          onPress={onRetrySync}
          disabled={isSyncing || forceOffline || unsyncedCount === 0}
          accessibilityRole="button"
          accessibilityLabel="Retry sync"
        >
          {isSyncing ? (
            <>
              <MotionLoader kind="sync" size={16} color={colors.warning} />
              <Text style={styles.actionTextSyncing}>Uploading…</Text>
            </>
          ) : (
            <>
              <Text style={styles.actionTextNeed}>
                {unsyncedCount} waiting · Retry
              </Text>
            </>
          )}
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 12,
    gap: 10,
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
  statusStack: {
    alignItems: 'flex-end',
    gap: 4,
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
  quietSync: {
    color: colors.faint,
    fontSize: 10,
    fontFamily: fonts.body,
    letterSpacing: 0.3,
    textTransform: 'uppercase',
  },
  actionChip: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
  },
  actionChipNeed: {
    backgroundColor: colors.accentSoft,
    borderColor: 'rgba(217, 29, 63, 0.35)',
  },
  actionChipSyncing: {
    backgroundColor: colors.warningSoft,
    borderColor: 'rgba(255, 184, 77, 0.35)',
  },
  actionTextNeed: {
    color: colors.accent,
    fontSize: 12,
    fontFamily: fonts.bodyBold,
  },
  actionTextSyncing: {
    color: colors.warning,
    fontSize: 12,
    fontFamily: fonts.bodyBold,
  },
});
