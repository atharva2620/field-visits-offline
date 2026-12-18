import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { BusyOverlay } from '../components/BusyOverlay';
import { MotionLoader } from '../components/MotionLoader';
import { SyncPanelSkeleton, VisitCardSkeleton } from '../components/Skeleton';
import { VisitCard } from '../components/VisitCard';
import { useVisits } from '../context/VisitsContext';
import type { RootTabParamList } from '../navigation/types';
import { colors } from '../theme/colors';
import { fonts } from '../theme/typography';
import { needsSync } from '../sync/syncEngine';

type Props = BottomTabScreenProps<RootTabParamList, 'Sync'>;

export function SyncScreen({ navigation }: Props) {
  const {
    visits,
    loading,
    isSyncing,
    unsyncedCount,
    apiConfig,
    isOnline,
    syncNow,
    setForceOffline,
    deleteVisit,
  } = useVisits();

  const waiting = visits.filter(needsSync);
  const offline = apiConfig.forceOffline || !isOnline;

  if (loading) {
    return (
      <View style={styles.safe}>
        <View style={styles.header}>
          <View style={styles.headerTop}>
            <View style={styles.headerCopy}>
              <Text style={styles.title}>Sync</Text>
              <Text style={styles.subtitle}>Loading sync inbox…</Text>
            </View>
            <Pressable
              onPress={() => navigation.navigate('Today')}
              accessibilityRole="button"
              accessibilityLabel="Done"
              hitSlop={8}
              style={styles.doneBtn}
            >
              <Text style={styles.doneText}>Done</Text>
            </Pressable>
          </View>
        </View>
        <View style={styles.oxynRow}>
          <MotionLoader kind="sync" size={48} color={colors.accent} />
          <Text style={styles.oxynLabel}>Preparing sync tools…</Text>
        </View>
        <SyncPanelSkeleton />
      </View>
    );
  }

  return (
    <View style={styles.safe}>
      <BusyOverlay
        visible={isSyncing}
        kind="sync"
        label="Uploading visits…"
      />
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View style={styles.headerCopy}>
            <Text style={styles.title}>Sync</Text>
            <Text style={styles.subtitle}>
              Push saved visits when you have signal again
            </Text>
          </View>
          <Pressable
            onPress={() => navigation.navigate('Today')}
            accessibilityRole="button"
            accessibilityLabel="Done"
            hitSlop={8}
            style={styles.doneBtn}
          >
            <Text style={styles.doneText}>Done</Text>
          </Pressable>
        </View>
      </View>

      <View style={styles.hero}>
        <View style={styles.heroCopy}>
          <Text style={styles.heroCount}>{unsyncedCount}</Text>
          <Text style={styles.heroLabel}>
            {unsyncedCount === 1 ? 'visit waiting' : 'visits waiting'}
          </Text>
          <Text style={styles.heroHint}>
            {offline
              ? 'You’re offline — visits stay on this phone until you retry.'
              : isSyncing
                ? 'Uploading to the fake endpoint…'
                : unsyncedCount > 0
                  ? 'Tap Retry sync to upload pending visits.'
                  : 'Everything on this phone is synced.'}
          </Text>
        </View>

        <Pressable
          style={[
            styles.retryBtn,
            (isSyncing || apiConfig.forceOffline || unsyncedCount === 0) &&
              styles.retryBtnDisabled,
          ]}
          onPress={() => void syncNow()}
          disabled={isSyncing || apiConfig.forceOffline || unsyncedCount === 0}
          accessibilityRole="button"
          accessibilityLabel="Retry sync"
        >
          {isSyncing ? (
            <MotionLoader kind="sync" size={26} color={colors.white} />
          ) : (
            <Text style={styles.retryText}>Retry sync</Text>
          )}
        </Pressable>
      </View>

      <View style={styles.demoRow}>
        <View style={styles.demoCopy}>
          <Text style={styles.demoLabel}>Simulate no signal</Text>
          <Text style={styles.demoHint}>
            Demo only — turns sync off so you can practice retry
          </Text>
        </View>
        <Switch
          value={apiConfig.forceOffline}
          onValueChange={setForceOffline}
          trackColor={{ false: colors.lineStrong, true: colors.accentSoft }}
          thumbColor={apiConfig.forceOffline ? colors.accent : colors.faint}
        />
      </View>

      <Text style={styles.section}>Waiting to sync</Text>

      {isSyncing && waiting.length > 0 ? (
        <View style={styles.list}>
          <VisitCardSkeleton count={Math.min(waiting.length, 3)} />
        </View>
      ) : waiting.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyTitle}>Inbox clear</Text>
          <Text style={styles.emptyBody}>
            New visits appear here until the stub endpoint accepts them.
          </Text>
        </View>
      ) : (
        <FlatList
          data={waiting}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <VisitCard
              visit={item}
              onEdit={(visit) =>
                navigation.navigate('Log', { visitId: visit.id })
              }
              onDelete={(visit) => void deleteVisit(visit.id)}
            />
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  oxynRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  oxynLabel: {
    flex: 1,
    color: colors.muted,
    fontSize: 13,
    fontFamily: fonts.body,
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 8,
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  headerCopy: {
    flex: 1,
    gap: 4,
    minWidth: 0,
  },
  title: {
    color: colors.ink,
    fontSize: 22,
    fontFamily: fonts.display,
    letterSpacing: -0.4,
  },
  subtitle: {
    color: colors.muted,
    fontSize: 13,
    fontFamily: fonts.bodyRegular,
  },
  doneBtn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
  },
  doneText: {
    color: colors.inkSoft,
    fontSize: 13,
    fontFamily: fonts.bodyBold,
  },
  hero: {
    marginHorizontal: 16,
    marginTop: 8,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 16,
    padding: 16,
    gap: 14,
  },
  heroCopy: {
    gap: 4,
  },
  heroCount: {
    color: colors.accent,
    fontSize: 36,
    fontFamily: fonts.display,
    letterSpacing: -1,
  },
  heroLabel: {
    color: colors.ink,
    fontSize: 15,
    fontFamily: fonts.bodyBold,
  },
  heroHint: {
    color: colors.muted,
    fontSize: 13,
    lineHeight: 19,
    fontFamily: fonts.bodyRegular,
    marginTop: 2,
  },
  retryBtn: {
    backgroundColor: colors.accent,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
  },
  retryBtnDisabled: {
    opacity: 0.4,
  },
  retryText: {
    color: colors.white,
    fontFamily: fonts.bodyBold,
    fontSize: 15,
  },
  demoRow: {
    marginHorizontal: 16,
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 12,
    gap: 12,
  },
  demoCopy: {
    flex: 1,
    gap: 2,
  },
  demoLabel: {
    color: colors.inkSoft,
    fontSize: 13,
    fontFamily: fonts.bodySemi,
  },
  demoHint: {
    color: colors.faint,
    fontSize: 11,
    fontFamily: fonts.bodyRegular,
    lineHeight: 15,
  },
  section: {
    marginTop: 18,
    marginBottom: 8,
    marginHorizontal: 16,
    color: colors.accentInk,
    fontFamily: fonts.bodyBold,
    fontSize: 12,
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },
  list: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  empty: {
    marginHorizontal: 16,
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
    gap: 6,
  },
  emptyTitle: {
    color: colors.ink,
    fontFamily: fonts.bodyBold,
    fontSize: 15,
  },
  emptyBody: {
    color: colors.muted,
    fontFamily: fonts.bodyRegular,
    fontSize: 13,
    lineHeight: 19,
  },
});
