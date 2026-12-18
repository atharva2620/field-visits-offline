import { Image, StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme/colors';
import { OUTCOME_LABELS, type Visit } from '../types/visit';
import { SyncBadge } from './SyncBadge';

function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function VisitCard({ visit }: { visit: Visit }) {
  return (
    <View style={styles.card}>
      <View style={styles.topRow}>
        <View style={styles.titleBlock}>
          <Text style={styles.shop}>{visit.shopName}</Text>
          <Text style={styles.meta}>
            {OUTCOME_LABELS[visit.outcome]} · {formatTime(visit.createdAt)}
          </Text>
        </View>
        <SyncBadge status={visit.syncStatus} />
      </View>

      {visit.note ? <Text style={styles.note}>{visit.note}</Text> : null}

      {visit.photoUri ? (
        <Image source={{ uri: visit.photoUri }} style={styles.photo} />
      ) : (
        <Text style={styles.noPhoto}>No shop-front photo</Text>
      )}

      {visit.lastSyncError ? (
        <Text style={styles.error}>
          Last error: {visit.lastSyncError}
          {visit.syncAttempts > 0 ? ` · attempts ${visit.syncAttempts}` : ''}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.line,
    borderWidth: 1,
    padding: 16,
    marginBottom: 12,
    gap: 10,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    alignItems: 'flex-start',
  },
  titleBlock: {
    flex: 1,
    gap: 4,
  },
  shop: {
    color: colors.ink,
    fontSize: 18,
    fontWeight: '700',
  },
  meta: {
    color: colors.muted,
    fontSize: 13,
  },
  note: {
    color: colors.ink,
    fontSize: 15,
    lineHeight: 22,
  },
  photo: {
    width: '100%',
    height: 160,
    backgroundColor: colors.line,
  },
  noPhoto: {
    color: colors.muted,
    fontSize: 13,
    fontStyle: 'italic',
  },
  error: {
    color: colors.danger,
    fontSize: 12,
    lineHeight: 18,
  },
});
