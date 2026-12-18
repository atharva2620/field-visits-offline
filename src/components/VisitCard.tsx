import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { useState } from 'react';
import { colors } from '../theme/colors';
import { fonts } from '../theme/typography';
import { OUTCOME_LABELS, type Visit } from '../types/visit';
import { ConfirmModal } from './ConfirmModal';
import { DeleteIcon, EditIcon } from './NavIcons';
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
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    if (!onDelete) {
      return;
    }
    setDeleting(true);
    try {
      await Promise.resolve(onDelete(visit));
      setConfirmOpen(false);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <View style={styles.card}>
      <View style={styles.topRow}>
        <View style={styles.titleBlock}>
          <Text style={styles.shop} numberOfLines={1}>
            {visit.shopName}
          </Text>
          <Text style={styles.meta}>
            {OUTCOME_LABELS[visit.outcome]} · {formatTime(visit.createdAt)}
          </Text>
        </View>

        <View style={styles.trailing}>
          <SyncBadge status={visit.syncStatus} />
          {onEdit || onDelete ? (
            <View style={styles.iconActions}>
              {onEdit ? (
                <Pressable
                  style={({ pressed }) => [
                    styles.iconBtn,
                    pressed && styles.iconBtnPressed,
                  ]}
                  onPress={() => onEdit(visit)}
                  hitSlop={8}
                  accessibilityRole="button"
                  accessibilityLabel={`Edit ${visit.shopName}`}
                >
                  <EditIcon size={17} color={colors.muted} />
                </Pressable>
              ) : null}
              {onDelete ? (
                <Pressable
                  style={({ pressed }) => [
                    styles.iconBtn,
                    pressed && styles.iconBtnDangerPressed,
                  ]}
                  onPress={() => setConfirmOpen(true)}
                  hitSlop={8}
                  accessibilityRole="button"
                  accessibilityLabel={`Delete ${visit.shopName}`}
                >
                  <DeleteIcon size={17} color={colors.danger} />
                </Pressable>
              ) : null}
            </View>
          ) : null}
        </View>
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

      <ConfirmModal
        visible={confirmOpen}
        title="Delete this visit?"
        message={`“${visit.shopName}” will be removed from this phone. This can’t be undone.`}
        confirmLabel="Delete"
        cancelLabel="Keep it"
        tone="danger"
        busy={deleting}
        onCancel={() => {
          if (!deleting) {
            setConfirmOpen(false);
          }
        }}
        onConfirm={() => void handleDelete()}
      />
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
    gap: 10,
    alignItems: 'flex-start',
  },
  titleBlock: {
    flex: 1,
    gap: 4,
    minWidth: 0,
    paddingRight: 4,
  },
  trailing: {
    alignItems: 'flex-end',
    gap: 8,
  },
  iconActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  iconBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBtnPressed: {
    backgroundColor: colors.surfaceMuted,
  },
  iconBtnDangerPressed: {
    backgroundColor: colors.dangerSoft,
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
