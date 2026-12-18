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

        <View style={styles.mediaCol}>
          {visit.photoUri ? (
            <Image source={{ uri: visit.photoUri }} style={styles.photo} />
          ) : (
            <View style={styles.photoPlaceholder}>
              <Text style={styles.photoPlaceholderText}>No photo</Text>
            </View>
          )}

          {hasActions ? (
            <View style={styles.actionBar}>
              {onEdit ? (
                <Pressable
                  style={({ pressed }) => [
                    styles.actionHalf,
                    styles.actionEdit,
                    pressed && styles.actionPressed,
                  ]}
                  onPress={() => onEdit(visit)}
                  accessibilityRole="button"
                  accessibilityLabel={`Edit ${visit.shopName}`}
                >
                  <EditIcon size={15} color={colors.ink} />
                  <Text style={styles.actionEditText}>Edit</Text>
                </Pressable>
              ) : null}
              {onEdit && onDelete ? <View style={styles.actionDivider} /> : null}
              {onDelete ? (
                <Pressable
                  style={({ pressed }) => [
                    styles.actionHalf,
                    styles.actionDelete,
                    pressed && styles.actionDeletePressed,
                  ]}
                  onPress={() => setConfirmOpen(true)}
                  accessibilityRole="button"
                  accessibilityLabel={`Delete ${visit.shopName}`}
                >
                  <DeleteIcon size={15} color={colors.danger} />
                  <Text style={styles.actionDeleteText}>Delete</Text>
                </Pressable>
              ) : null}
            </View>
          ) : null}
        </View>
      </View>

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
    padding: 14,
    marginBottom: 12,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: 12,
  },
  details: {
    flex: 1,
    minWidth: 0,
    gap: 8,
    paddingRight: 2,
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
  mediaCol: {
    width: 118,
    flexShrink: 0,
    gap: 0,
  },
  photo: {
    width: 118,
    height: 118,
    borderTopLeftRadius: 14,
    borderTopRightRadius: 14,
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
    backgroundColor: colors.surfaceMuted,
  },
  photoPlaceholder: {
    width: 118,
    height: 118,
    borderTopLeftRadius: 14,
    borderTopRightRadius: 14,
    backgroundColor: colors.surfaceMuted,
    borderWidth: 1,
    borderBottomWidth: 0,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  photoPlaceholderText: {
    color: colors.faint,
    fontSize: 11,
    fontFamily: fonts.body,
    textAlign: 'center',
  },
  actionBar: {
    flexDirection: 'row',
    alignItems: 'stretch',
    marginTop: -14,
    backgroundColor: colors.bgElevated,
    borderWidth: 1.5,
    borderColor: colors.accent,
    borderRadius: 12,
    overflow: 'hidden',
    minHeight: 36,
    shadowColor: colors.black,
    shadowOpacity: 0.35,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  actionHalf: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 8,
    paddingHorizontal: 4,
  },
  actionEdit: {
    backgroundColor: colors.bgElevated,
  },
  actionDelete: {
    backgroundColor: colors.bgElevated,
  },
  actionPressed: {
    backgroundColor: colors.surfaceHover,
  },
  actionDeletePressed: {
    backgroundColor: colors.dangerSoft,
  },
  actionDivider: {
    width: 1,
    backgroundColor: colors.lineStrong,
  },
  actionEditText: {
    color: colors.ink,
    fontSize: 11,
    fontFamily: fonts.bodyBold,
  },
  actionDeleteText: {
    color: colors.danger,
    fontSize: 11,
    fontFamily: fonts.bodyBold,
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
