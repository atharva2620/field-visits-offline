import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { FlatList, StyleSheet, Text, View } from 'react-native';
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
  const { todaysVisits, loading, error, refresh, deleteVisit } = useVisits();

  return (
    <View style={styles.safe}>
      <View style={styles.titleRow}>
        <Text style={styles.title}>Today’s visits</Text>
        <Text style={styles.subtitle}>
          {todaysVisits.length === 0
            ? 'Log from the center button below'
            : `${todaysVisits.length} logged · edit or delete anytime`}
        </Text>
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
