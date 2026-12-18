import { useRef, useState } from 'react';
import {
  Animated,
  Image,
  PanResponder,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { colors } from '../theme/colors';
import { fonts } from '../theme/typography';
import { OUTCOME_LABELS, type Visit } from '../types/visit';
import { ConfirmModal } from './ConfirmModal';
import { MotionLoader } from './MotionLoader';
import { DeleteIcon, EditIcon } from './NavIcons';
import { SkeletonBone } from './Skeleton';
import { SyncBadge } from './SyncBadge';

const DELETE_REVEAL = 96;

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
  const translateX = useRef(new Animated.Value(0)).current;
  const dragX = useRef(0);

  const snapTo = (toValue: number) => {
    Animated.spring(translateX, {
      toValue,
      useNativeDriver: false,
      bounciness: 0,
      speed: 20,
    }).start();
    dragX.current = toValue;
  };

  const closeSwipe = () => snapTo(0);

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_evt, gesture) => {
        if (!onDelete) {
          return false;
        }
        return (
          Math.abs(gesture.dx) > 10 &&
          Math.abs(gesture.dx) > Math.abs(gesture.dy) * 1.2
        );
      },
      onPanResponderGrant: () => {
        translateX.stopAnimation((value) => {
          dragX.current = value;
        });
      },
      onPanResponderMove: (_evt, gesture) => {
        const next = Math.max(
          0,
          Math.min(DELETE_REVEAL, dragX.current + gesture.dx),
        );
        translateX.setValue(next);
      },
      onPanResponderRelease: (_evt, gesture) => {
        const current = Math.max(
          0,
          Math.min(DELETE_REVEAL, dragX.current + gesture.dx),
        );
        const shouldOpen =
          gesture.vx > 0.35 || current > DELETE_REVEAL * 0.45;
        snapTo(shouldOpen ? DELETE_REVEAL : 0);
      },
      onPanResponderTerminate: () => {
        snapTo(dragX.current > DELETE_REVEAL * 0.45 ? DELETE_REVEAL : 0);
      },
    }),
  ).current;

  const handleDelete = async () => {
    if (!onDelete) {
      return;
    }
    setDeleting(true);
    try {
      await Promise.resolve(onDelete(visit));
      setConfirmOpen(false);
      closeSwipe();
    } finally {
      setDeleting(false);
    }
  };

  const mutating = deleting || visit.syncStatus === 'syncing';

  const cardBody = (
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

          <View style={styles.syncEditRow}>
            <SyncBadge status={visit.syncStatus} />
            {onEdit ? (
              <Pressable
                style={({ pressed }) => [
                  styles.editChip,
                  pressed && styles.editChipPressed,
                ]}
                onPress={() => {
                  closeSwipe();
                  onEdit(visit);
                }}
                accessibilityRole="button"
                accessibilityLabel={`Edit ${visit.shopName}`}
                hitSlop={6}
              >
                <EditIcon size={14} color={colors.muted} />
                <Text style={styles.editChipText}>Edit</Text>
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

      {onDelete ? (
        <Text style={styles.swipeHint}>Swipe right to delete</Text>
      ) : null}

      {mutating ? (
        <View style={styles.mutatingOverlay} accessibilityLabel="Updating visit">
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
  );

  if (!onDelete) {
    return <View style={styles.wrap}>{cardBody}</View>;
  }

  return (
    <View style={styles.wrap}>
      <View style={styles.deleteRail}>
        <Pressable
          style={styles.deleteAction}
          onPress={() => setConfirmOpen(true)}
          accessibilityRole="button"
          accessibilityLabel={`Delete ${visit.shopName}`}
        >
          <DeleteIcon size={20} color={colors.white} />
          <Text style={styles.deleteActionText}>Delete</Text>
        </Pressable>
      </View>

      <Animated.View
        style={[styles.front, { transform: [{ translateX }] }]}
        {...panResponder.panHandlers}
      >
        {cardBody}
      </Animated.View>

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
    borderRadius: 16,
    overflow: 'hidden',
    position: 'relative',
  },
  deleteRail: {
    ...StyleSheet.absoluteFill,
    justifyContent: 'center',
    alignItems: 'flex-start',
    backgroundColor: colors.accent,
    paddingLeft: 18,
  },
  deleteAction: {
    width: DELETE_REVEAL - 12,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  deleteActionText: {
    color: colors.white,
    fontSize: 12,
    fontFamily: fonts.bodyBold,
  },
  front: {
    backgroundColor: colors.bg,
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
  syncEditRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 2,
  },
  editChip: {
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
  editChipPressed: {
    backgroundColor: colors.surfaceHover,
  },
  editChipText: {
    color: colors.muted,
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
  swipeHint: {
    color: colors.faint,
    fontSize: 10,
    fontFamily: fonts.body,
    letterSpacing: 0.2,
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
