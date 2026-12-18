import { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme/colors';
import { fonts } from '../theme/typography';
import { OUTCOME_LABELS, type Visit } from '../types/visit';
import { ConfirmModal } from './ConfirmModal';
import { MotionLoader } from './MotionLoader';
import { DeleteIcon, EditIcon } from './NavIcons';
import { SkeletonBone } from './Skeleton';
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
  const mutating = deleting || visit.syncStatus === 'syncing';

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
    <View style={styles.wrap}>
      <View style={styles.card}>
        <View style={styles.row}>
          <View style={styles.details}>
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

            <View style={styles.metaRow}>
              <SyncBadge status={visit.syncStatus} />
              {onEdit ? (
                <Pressable
                  style={({ pressed }) => [
                    styles.chip,
                    pressed && styles.chipPressed,
                  ]}
                  onPress={() => onEdit(visit)}
                  accessibilityRole="button"
                  accessibilityLabel={`Edit ${visit.shopName}`}
                  hitSlop={6}
                >
                  <EditIcon size={14} color={colors.muted} />
                  <Text style={styles.chipEditText}>Edit</Text>
                </Pressable>
              ) : null}
              {onDelete ? (
                <Pressable
                  style={({ pressed }) => [
                    styles.chip,
                    styles.chipDelete,
                    pressed && styles.chipDeletePressed,
                  ]}
                  onPress={() => setConfirmOpen(true)}
                  accessibilityRole="button"
                  accessibilityLabel={`Delete ${visit.shopName}`}
                  hitSlop={6}
                >
                  <DeleteIcon size={14} color={colors.danger} />
                  <Text style={styles.chipDeleteText}>Delete</Text>
                </Pressable>
              ) : null}
            </View>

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

        {mutating ? (
          <View
            style={styles.mutatingOverlay}
            accessibilityLabel="Updating visit"
          >
            <MotionLoader
              kind={deleting ? 'save' : 'sync'}
              size={42}
              color={deleting ? colors.danger : colors.warning}
            />
            <View style={styles.mutatingBones}>
              <SkeletonBone width={96} height={8} radius={4} />
              <SkeletonBone width={64} height={8} radius={4} />
            </View>
          </View>
        ) : null}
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
  wrap: {
    marginBottom: 12,
  },
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.line,
    borderWidth: 1,
    borderRadius: 16,
    padding: 14,
    gap: 10,
    overflow: 'hidden',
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
    fontSize: 17,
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
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 2,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: colors.surfaceMuted,
    borderWidth: 1,
    borderColor: colors.line,
  },
  chipPressed: {
    backgroundColor: colors.surfaceHover,
  },
  chipDelete: {
    backgroundColor: colors.dangerSoft,
    borderColor: 'rgba(255, 92, 122, 0.28)',
  },
  chipDeletePressed: {
    backgroundColor: 'rgba(255, 92, 122, 0.28)',
  },
  chipEditText: {
    color: colors.muted,
    fontSize: 11,
    fontFamily: fonts.bodyBold,
  },
  chipDeleteText: {
    color: colors.danger,
    fontSize: 11,
    fontFamily: fonts.bodyBold,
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
  mutatingOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(10, 9, 9, 0.72)',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    borderRadius: 16,
  },
  mutatingBones: {
    alignItems: 'center',
    gap: 6,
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
