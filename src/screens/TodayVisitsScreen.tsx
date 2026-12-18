import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { EmptyState } from '../components/EmptyState';
import { ErrorBanner } from '../components/ErrorBanner';
import { MotionLoader } from '../components/MotionLoader';
import { VisitCard } from '../components/VisitCard';
import { useVisits } from '../context/VisitsContext';
import type { RootStackParamList } from '../navigation/types';
import { colors } from '../theme/colors';
import { fonts } from '../theme/typography';

type Props = NativeStackScreenProps<RootStackParamList, 'TodayVisits'>;

export function TodayVisitsScreen({ navigation }: Props) {
  const {
    todaysVisits,
    loading,
    error,
    isOnline,
    isSyncing,
    unsyncedCount,
    apiConfig,
    refresh,
    syncNow,
    setForceOffline,
  } = useVisits();

  const offline = apiConfig.forceOffline || !isOnline;
  const networkLabel = apiConfig.forceOffline
    ? 'Forced offline'
    : isOnline
      ? 'Online'
      : 'No signal';

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <View style={styles.header}>
        <Text style={styles.logo}>
          <Text style={styles.logoAccent}>ID8</Text>
          <Text style={styles.logoBrace}>{' {'}</Text>
          <Text style={styles.logoWord}>FIELD</Text>
          <Text style={styles.logoBrace}>{'}'}</Text>
        </Text>
        <Text style={styles.brand}>Field Visits</Text>
        <Text style={styles.subtitle}>
          Today’s log · saved on device · syncs when signal returns
        </Text>
      </View>

      <View
        style={[
          styles.statusCard,
          offline ? styles.statusOffline : styles.statusOnline,
        ]}
      >
        <View style={styles.statusLeft}>
          {isSyncing ? (
            <MotionLoader
              kind="sync"
              size={28}
              color={offline ? colors.offline : colors.accent}
            />
          ) : (
            <View
              style={[
                styles.statusDot,
                { backgroundColor: offline ? colors.offline : colors.synced },
              ]}
            />
          )}
          <Text
            style={[
              styles.statusTitle,
              { color: offline ? colors.offline : colors.ink },
            ]}
          >
            {networkLabel}
          </Text>
        </View>
        <Text
          style={[
            styles.statusMeta,
            { color: offline ? colors.offline : colors.muted },
          ]}
        >
          {isSyncing
            ? 'Syncing…'
            : unsyncedCount > 0
              ? `${unsyncedCount} waiting`
              : 'All clear'}
        </Text>
      </View>

      <View style={styles.controls}>
        <View style={styles.controlCard}>
          <View style={styles.switchCopy}>
            <Text style={styles.switchLabel}>Simulate no signal</Text>
            <Text style={styles.switchHint}>Demo offline capture & retry</Text>
          </View>
          <Switch
            value={apiConfig.forceOffline}
            onValueChange={setForceOffline}
            trackColor={{ false: colors.lineStrong, true: colors.accentSoft }}
            thumbColor={apiConfig.forceOffline ? colors.accent : colors.faint}
          />
        </View>

        <Pressable
          style={[
            styles.secondaryBtn,
            (isSyncing || apiConfig.forceOffline) && styles.secondaryBtnDisabled,
          ]}
          onPress={() => void syncNow()}
          disabled={isSyncing || apiConfig.forceOffline}
        >
          {isSyncing ? (
            <View style={styles.secondaryBtnInner}>
              <MotionLoader kind="sync" size={22} color={colors.accent} />
              <Text style={styles.secondaryBtnText}>Syncing…</Text>
            </View>
          ) : (
            <Text style={styles.secondaryBtnText}>Retry sync now</Text>
          )}
        </Pressable>
      </View>

      {error ? <ErrorBanner message={error} onRetry={() => void refresh()} /> : null}

      <View style={styles.sectionHead}>
        <Text style={styles.sectionTitle}>Today</Text>
        <View style={styles.sectionCountWrap}>
          <Text style={styles.sectionCount}>{todaysVisits.length}</Text>
        </View>
      </View>

      {loading ? (
        <View style={styles.loading}>
          <MotionLoader kind="load" size={88} color={colors.accent} />
          <Text style={styles.loadingText}>Loading saved visits…</Text>
        </View>
      ) : (
        <FlatList
          data={todaysVisits}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <EmptyState
              title="No visits yet today"
              body="Log a shop visit. It’s saved on this phone first, then synced when the network returns."
            />
          }
          renderItem={({ item }) => <VisitCard visit={item} />}
        />
      )}

      <View style={styles.footer}>
        <Pressable
          style={({ pressed }) => [
            styles.primaryBtn,
            pressed && styles.primaryBtnPressed,
          ]}
          onPress={() => navigation.navigate('LogVisit')}
        >
          <Text style={styles.primaryBtnText}>Log a visit</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 16,
    gap: 6,
  },
  logo: {
    fontSize: 13,
    letterSpacing: 0.6,
    marginBottom: 4,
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
  brand: {
    fontSize: 28,
    fontFamily: fonts.display,
    color: colors.ink,
    letterSpacing: -0.6,
  },
  subtitle: {
    fontSize: 13,
    color: colors.muted,
    fontFamily: fonts.bodyRegular,
    lineHeight: 19,
  },
  statusCard: {
    marginHorizontal: 20,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
  },
  statusOnline: {
    backgroundColor: colors.syncedSoft,
    borderColor: 'rgba(61, 220, 151, 0.28)',
  },
  statusOffline: {
    backgroundColor: colors.offlineSoft,
    borderColor: 'rgba(255, 138, 92, 0.28)',
  },
  statusLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statusTitle: {
    fontSize: 14,
    fontFamily: fonts.bodyBold,
  },
  statusMeta: {
    fontSize: 12,
    fontFamily: fonts.bodySemi,
  },
  controls: {
    paddingHorizontal: 20,
    paddingTop: 12,
    gap: 10,
  },
  controlCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 12,
  },
  switchCopy: {
    flex: 1,
    gap: 2,
  },
  switchLabel: {
    color: colors.ink,
    fontSize: 14,
    fontFamily: fonts.bodySemi,
  },
  switchHint: {
    color: colors.faint,
    fontSize: 12,
    fontFamily: fonts.bodyRegular,
  },
  secondaryBtn: {
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.bgElevated,
    borderRadius: 12,
    paddingVertical: 13,
    alignItems: 'center',
  },
  secondaryBtnInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  secondaryBtnDisabled: {
    opacity: 0.45,
  },
  secondaryBtnText: {
    color: colors.inkSoft,
    fontFamily: fonts.bodyBold,
    fontSize: 14,
  },
  sectionHead: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 4,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  sectionTitle: {
    fontFamily: fonts.displaySemi,
    fontSize: 15,
    color: colors.accentInk,
    letterSpacing: 0.2,
  },
  sectionCountWrap: {
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    paddingHorizontal: 7,
    backgroundColor: colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionCount: {
    color: colors.muted,
    fontFamily: fonts.bodyBold,
    fontSize: 12,
  },
  list: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 120,
  },
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 14,
  },
  loadingText: {
    color: colors.muted,
    fontFamily: fonts.body,
  },
  footer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 18,
    backgroundColor: 'rgba(10, 9, 9, 0.92)',
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
  primaryBtn: {
    backgroundColor: colors.accent,
    paddingVertical: 16,
    alignItems: 'center',
    borderRadius: 12,
  },
  primaryBtnPressed: {
    backgroundColor: colors.accentHover,
  },
  primaryBtnText: {
    color: colors.white,
    fontSize: 15,
    fontFamily: fonts.bodyBold,
    letterSpacing: 0.2,
  },
});
