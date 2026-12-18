import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { EmptyState } from '../components/EmptyState';
import { ErrorBanner } from '../components/ErrorBanner';
import { MotionLoader } from '../components/MotionLoader';
import { VisitCardSkeleton } from '../components/Skeleton';
import { VisitCard } from '../components/VisitCard';
import { useVisits } from '../context/VisitsContext';
import type { RootTabParamList } from '../navigation/types';
import { colors } from '../theme/colors';
import { fonts } from '../theme/typography';

type Props = BottomTabScreenProps<RootTabParamList, 'Today'>;

export function TodayVisitsScreen({ navigation }: Props) {
  const { todaysVisits, loading, isSyncing, error, refresh, deleteVisit } =
    useVisits();

  return (
    <View style={styles.safe}>
      <View style={styles.titleRow}>
        <Text style={styles.title}>Today’s visits</Text>
        <Text style={styles.subtitle}>
          {loading
            ? 'Loading saved visits…'
            : todaysVisits.length === 0
              ? 'Log from the center button below'
              : `${todaysVisits.length} logged · edit or delete anytime`}
        </Text>
      </View>

      {error ? (
        <ErrorBanner message={error} onRetry={() => void refresh()} />
      ) : null}

      {loading ? (
        <View style={styles.skeletonWrap}>
          <View style={styles.oxynRow}>
            <MotionLoader kind="load" size={56} color={colors.accent} />
            <Text style={styles.oxynLabel}>Pulling visits from this phone…</Text>
          </View>
          <VisitCardSkeleton count={3} />
        </View>
      ) : (
        <FlatList
          data={todaysVisits}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={
            isSyncing
              ? () => (
                  <View style={styles.syncBanner}>
                    <MotionLoader kind="sync" size={28} color={colors.warning} />
                    <Text style={styles.syncBannerText}>Syncing visits…</Text>
                  </View>
                )
              : undefined
          }
          ListEmptyComponent={
            <EmptyState
              title="No visits yet today"
              body="Tap the red Log visit button in the center of the footer. Your entry is saved on this phone first."
            />
          }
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
  titleRow: {
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 10,
    gap: 4,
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
  list: {
    paddingHorizontal: 16,
    paddingTop: 4,
    paddingBottom: 28,
  },
  skeletonWrap: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 4,
  },
  oxynRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 14,
    paddingVertical: 8,
  },
  oxynLabel: {
    flex: 1,
    color: colors.muted,
    fontSize: 13,
    fontFamily: fonts.body,
  },
  syncBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: colors.warningSoft,
    borderWidth: 1,
    borderColor: 'rgba(255, 184, 77, 0.28)',
  },
  syncBannerText: {
    color: colors.warning,
    fontSize: 13,
    fontFamily: fonts.bodySemi,
  },
});
