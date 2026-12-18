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
  const hasActions = Boolean(onEdit || onDelete);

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
      <View style={styles.row}>
        <View style={styles.details}>
          <SyncBadge status={visit.syncStatus} />

          <Text style={styles.shop} numberOfLines={2}>
            {visit.shopName}
          </Text>

          <Text style={styles.meta}>
            {OUTCOME_LABELS[visit.outcome]} · {formatTime(visit.createdAt)}
          </Text>

          {visit.note ? (
            <Text style={styles.note} numberOfLines={3}>
              {visit.note}
            </Text>
          ) : null}

          {visit.lastSyncError ? (
            <View style={styles.errorBox}>
              <Text style={styles.error} numberOfLines={2}>
                {visit.lastSyncError}
                {visit.syncAttempts > 0
                  ? ` · attempt ${visit.syncAttempts}`
                  : ''}
              </Text>
            </View>
          ) : null}
        </View>

        {visit.photoUri ? (
          <Image source={{ uri: visit.photoUri }} style={styles.photo} />
        ) : (
          <View style={styles.photoPlaceholder}>
            <Text style={styles.photoPlaceholderText}>No photo</Text>
          </View>
        )}
      </View>

      {hasActions ? (
        <View style={styles.actions}>
          {onEdit ? (
            <Pressable
              style={({ pressed }) => [
                styles.actionBtn,
                pressed && styles.actionBtnPressed,
              ]}
              onPress={() => onEdit(visit)}
              accessibilityRole="button"
              accessibilityLabel={`Edit ${visit.shopName}`}
            >
              <EditIcon size={16} color={colors.muted} />
              <Text style={styles.actionEditLabel}>Edit</Text>
            </Pressable>
          ) : null}

          {onEdit && onDelete ? <View style={styles.actionsRule} /> : null}

          {onDelete ? (
            <Pressable
              style={({ pressed }) => [
                styles.actionBtn,
                pressed && styles.actionBtnDangerPressed,
              ]}
              onPress={() => setConfirmOpen(true)}
              accessibilityRole="button"
              accessibilityLabel={`Delete ${visit.shopName}`}
            >
              <DeleteIcon size={16} color={colors.danger} />
              <Text style={styles.actionDeleteLabel}>Delete</Text>
            </Pressable>
          ) : null}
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
    paddingTop: 14,
    paddingHorizontal: 14,
    paddingBottom: 4,
    marginBottom: 12,
    gap: 12,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  details: {
    flex: 1,
    minWidth: 0,
    gap: 8,
  },
  shop: {
    color: colors.ink,
    fontSize: 16,
    lineHeight: 22,
    fontFamily: fonts.displaySemi,
    letterSpacing: -0.2,
  },
  meta: {
    color: colors.muted,
    fontSize: 12,
    fontFamily: fonts.body,
  },
  note: {
    color: colors.inkSoft,
    fontSize: 13,
    lineHeight: 18,
    fontFamily: fonts.bodyRegular,
  },
  photo: {
    width: 104,
    height: 104,
    borderRadius: 14,
    backgroundColor: colors.surfaceMuted,
    flexShrink: 0,
  },
  photoPlaceholder: {
    width: 104,
    height: 104,
    borderRadius: 14,
    backgroundColor: colors.surfaceMuted,
    borderWidth: 1,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
    flexShrink: 0,
  },
  photoPlaceholderText: {
    color: colors.faint,
    fontSize: 11,
    fontFamily: fonts.body,
    textAlign: 'center',
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: colors.line,
    marginHorizontal: -14,
    paddingHorizontal: 6,
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
  },
  actionBtnPressed: {
    backgroundColor: colors.surfaceMuted,
  },
  actionBtnDangerPressed: {
    backgroundColor: colors.dangerSoft,
  },
  actionsRule: {
    width: 1,
    alignSelf: 'stretch',
    backgroundColor: colors.line,
    marginVertical: 8,
  },
  actionEditLabel: {
    color: colors.muted,
    fontSize: 13,
    fontFamily: fonts.bodySemi,
  },
  actionDeleteLabel: {
    color: colors.danger,
    fontSize: 13,
    fontFamily: fonts.bodySemi,
  },
  errorBox: {
    backgroundColor: colors.dangerSoft,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: 'rgba(255, 92, 122, 0.28)',
  },
  error: {
    color: colors.danger,
    fontSize: 11,
    lineHeight: 15,
    fontFamily: fonts.bodySemi,
  },
});
