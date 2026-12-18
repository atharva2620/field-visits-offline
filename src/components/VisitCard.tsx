import {
  Alert,
  Image,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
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

type Props = {
  visit: Visit;
  onEdit?: (visit: Visit) => void;
  onDelete?: (visit: Visit) => void;
};

export function VisitCard({ visit, onEdit, onDelete }: Props) {
  const confirmDelete = () => {
    const message = `Remove “${visit.shopName}” from this phone? This can’t be undone.`;

    if (Platform.OS === 'web') {
      // RN Alert is unreliable on web; use the browser confirm.
      if (typeof window !== 'undefined' && window.confirm(message)) {
        onDelete?.(visit);
      }
      return;
    }

    Alert.alert('Delete visit?', message, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => onDelete?.(visit),
      },
    ]);
  };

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

      {onEdit || onDelete ? (
        <View style={styles.actions}>
          {onEdit ? (
            <Pressable
              style={styles.editBtn}
              onPress={() => onEdit(visit)}
              accessibilityRole="button"
              accessibilityLabel={`Edit ${visit.shopName}`}
            >
              <Text style={styles.editText}>Edit</Text>
            </Pressable>
          ) : null}
          {onDelete ? (
            <Pressable
              style={styles.deleteBtn}
              onPress={confirmDelete}
              accessibilityRole="button"
              accessibilityLabel={`Delete ${visit.shopName}`}
            >
              <Text style={styles.deleteText}>Delete</Text>
            </Pressable>
          ) : null}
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
  actions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 2,
  },
  editBtn: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.bgElevated,
  },
  editText: {
    color: colors.ink,
    fontFamily: fonts.bodyBold,
    fontSize: 13,
  },
  deleteBtn: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 92, 122, 0.35)',
    backgroundColor: colors.dangerSoft,
  },
  deleteText: {
    color: colors.danger,
    fontFamily: fonts.bodyBold,
    fontSize: 13,
  },
});
