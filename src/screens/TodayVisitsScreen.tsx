import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { EmptyState } from '../components/EmptyState';
import { ErrorBanner } from '../components/ErrorBanner';
import { MotionLoader } from '../components/MotionLoader';
import { VisitCard } from '../components/VisitCard';
import { useVisits } from '../context/VisitsContext';
import type { RootTabParamList } from '../navigation/types';
import { colors } from '../theme/colors';
import { fonts } from '../theme/typography';

type Props = BottomTabScreenProps<RootTabParamList, 'Today'>;

export function TodayVisitsScreen({ navigation }: Props) {
  const {
    todaysVisits,
    loading,
    error,
    apiConfig,
    refresh,
    setForceOffline,
  } = useVisits();

  return (
    <View style={styles.safe}>
      <View style={styles.titleRow}>
        <View>
          <Text style={styles.title}>Today’s visits</Text>
          <Text style={styles.subtitle}>
            Everything here survives a refresh
          </Text>
        </View>
        <Pressable
          style={styles.logChip}
          onPress={() => navigation.navigate('Log')}
        >
          <Text style={styles.logChipText}>＋ Log</Text>
        </Pressable>
      </View>

      <View style={styles.demoRow}>
        <View style={styles.demoCopy}>
          <Text style={styles.demoLabel}>Simulate no signal</Text>
          <Text style={styles.demoHint}>For demo only</Text>
        </View>
        <Switch
          value={apiConfig.forceOffline}
          onValueChange={setForceOffline}
          trackColor={{ false: colors.lineStrong, true: colors.accentSoft }}
          thumbColor={apiConfig.forceOffline ? colors.accent : colors.faint}
        />
      </View>

      {error ? (
        <ErrorBanner message={error} onRetry={() => void refresh()} />
      ) : null}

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
              body="Tap Log visit in the bottom bar. Your entry is saved on this phone, even if you refresh."
            />
          }
          renderItem={({ item }) => <VisitCard visit={item} />}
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
  titleRow: {
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  title: {
    color: colors.ink,
    fontSize: 22,
    fontFamily: fonts.display,
    letterSpacing: -0.4,
  },
  subtitle: {
    color: colors.muted,
    fontSize: 12,
    fontFamily: fonts.bodyRegular,
    marginTop: 2,
  },
  logChip: {
    backgroundColor: colors.accentSoft,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: 'rgba(217, 29, 63, 0.35)',
  },
  logChipText: {
    color: colors.accentInk,
    fontFamily: fonts.bodyBold,
    fontSize: 13,
  },
  demoRow: {
    marginHorizontal: 16,
    marginBottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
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
  },
  list: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 24,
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
});
