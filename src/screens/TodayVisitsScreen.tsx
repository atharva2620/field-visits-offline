import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  ActivityIndicator,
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
import { VisitCard } from '../components/VisitCard';
import { useVisits } from '../context/VisitsContext';
import { colors } from '../theme/colors';
import type { RootStackParamList } from '../navigation/types';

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

  const networkLabel = apiConfig.forceOffline
    ? 'Forced offline (demo)'
    : isOnline
      ? 'Online'
      : 'No signal';

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <View style={styles.header}>
        <Text style={styles.brand}>Field Visits</Text>
        <Text style={styles.subtitle}>Today’s log · survives restarts</Text>
      </View>

      <View
        style={[
          styles.networkBar,
          {
            backgroundColor:
              apiConfig.forceOffline || !isOnline
                ? colors.offlineSoft
                : colors.accentSoft,
          },
        ]}
      >
        <Text
          style={[
            styles.networkText,
            {
              color:
                apiConfig.forceOffline || !isOnline
                  ? colors.offline
                  : colors.accent,
            },
          ]}
        >
          {networkLabel}
          {unsyncedCount > 0 ? ` · ${unsyncedCount} waiting to sync` : ''}
          {isSyncing ? ' · syncing…' : ''}
        </Text>
      </View>

      <View style={styles.controls}>
        <View style={styles.switchRow}>
          <Text style={styles.switchLabel}>Simulate no signal</Text>
          <Switch
            value={apiConfig.forceOffline}
            onValueChange={setForceOffline}
            trackColor={{ false: colors.line, true: colors.offlineSoft }}
            thumbColor={apiConfig.forceOffline ? colors.offline : colors.muted}
          />
        </View>
        <Pressable
          style={styles.secondaryBtn}
          onPress={() => void syncNow()}
          disabled={isSyncing || apiConfig.forceOffline}
        >
          <Text style={styles.secondaryBtnText}>
            {isSyncing ? 'Syncing…' : 'Retry sync now'}
          </Text>
        </Pressable>
      </View>

      {error ? <ErrorBanner message={error} onRetry={() => void refresh()} /> : null}

      {loading ? (
        <View style={styles.loading}>
          <ActivityIndicator color={colors.accent} />
          <Text style={styles.loadingText}>Loading saved visits…</Text>
        </View>
      ) : (
        <FlatList
          data={todaysVisits}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          ListEmptyComponent={
            <EmptyState
              title="No visits yet today"
              body="Log a shop visit. It is saved on this phone first, then synced when the network returns."
            />
          }
          renderItem={({ item }) => <VisitCard visit={item} />}
        />
      )}

      <View style={styles.footer}>
        <Pressable
          style={styles.primaryBtn}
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
    paddingTop: 12,
    paddingBottom: 8,
    gap: 4,
  },
  brand: {
    fontSize: 28,
    fontWeight: '800',
    color: colors.ink,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 14,
    color: colors.muted,
  },
  networkBar: {
    marginHorizontal: 20,
    marginTop: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  networkText: {
    fontSize: 13,
    fontWeight: '600',
  },
  controls: {
    paddingHorizontal: 20,
    paddingTop: 12,
    gap: 10,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  switchLabel: {
    color: colors.ink,
    fontSize: 14,
    fontWeight: '600',
  },
  secondaryBtn: {
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
    paddingVertical: 12,
    alignItems: 'center',
  },
  secondaryBtnText: {
    color: colors.ink,
    fontWeight: '700',
  },
  list: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 120,
  },
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  loadingText: {
    color: colors.muted,
  },
  footer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    padding: 20,
    backgroundColor: colors.bg,
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
  primaryBtn: {
    backgroundColor: colors.accent,
    paddingVertical: 16,
    alignItems: 'center',
  },
  primaryBtnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '800',
  },
});
