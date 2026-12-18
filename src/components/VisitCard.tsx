import { Image, StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme/colors';
import { fonts } from '../theme/typography';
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
        <View style={styles.noPhotoBox}>
          <Text style={styles.noPhoto}>No shop-front photo</Text>
        </View>
      )}

      {visit.lastSyncError ? (
        <View style={styles.errorBox}>
          <Text style={styles.error}>
            {visit.lastSyncError}
            {visit.syncAttempts > 0 ? ` · attempt ${visit.syncAttempts}` : ''}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.line,
    borderWidth: 1,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    gap: 12,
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
    fontSize: 17,
    fontFamily: fonts.displaySemi,
    letterSpacing: -0.2,
  },
  meta: {
    color: colors.muted,
    fontSize: 13,
    fontFamily: fonts.body,
  },
  note: {
    color: colors.inkSoft,
    fontSize: 14,
    lineHeight: 21,
    fontFamily: fonts.bodyRegular,
  },
  photo: {
    width: '100%',
    height: 152,
    borderRadius: 12,
    backgroundColor: colors.surfaceMuted,
  },
  noPhotoBox: {
    borderRadius: 10,
    backgroundColor: colors.surfaceMuted,
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: colors.line,
  },
  noPhoto: {
    color: colors.faint,
    fontSize: 13,
    fontFamily: fonts.body,
  },
  errorBox: {
    backgroundColor: colors.dangerSoft,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 92, 122, 0.28)',
  },
  error: {
    color: colors.danger,
    fontSize: 12,
    lineHeight: 17,
    fontFamily: fonts.bodySemi,
  },
});
