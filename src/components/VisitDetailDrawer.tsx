import { useEffect, useRef } from 'react';
import {
  Animated,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../theme/colors';
import { fonts } from '../theme/typography';
import {
  getVisitPhotos,
  OUTCOME_LABELS,
  type Visit,
} from '../types/visit';
import { PhotoCarouselWide } from './PhotoCarousel';
import { DeleteIcon, EditIcon } from './NavIcons';
import { PORTRAIT_MAX_WIDTH } from './PortraitLayout';
import { SyncStatusButton } from './SyncStatusButton';

function formatWhen(iso: string): string {
  const d = new Date(iso);
  return `${d.toLocaleDateString([], {
    month: 'short',
    day: 'numeric',
  })} · ${d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
}

type Props = {
  visit: Visit | null;
  visible: boolean;
  initialPhotoIndex?: number;
  onClose: () => void;
  onEdit?: (visit: Visit) => void;
  onDelete?: (visit: Visit) => void;
};

export function VisitDetailDrawer({
  visit,
  visible,
  initialPhotoIndex = 0,
  onClose,
  onEdit,
  onDelete,
}: Props) {
  const insets = useSafeAreaInsets();
  const { width: windowWidth, height: windowHeight } = useWindowDimensions();
  const columnWidth = Math.min(PORTRAIT_MAX_WIDTH, windowWidth);
  const slide = useRef(new Animated.Value(40)).current;
  const fade = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      fade.setValue(0);
      slide.setValue(48);
      Animated.parallel([
        Animated.timing(fade, {
          toValue: 1,
          duration: 180,
          useNativeDriver: true,
        }),
        Animated.spring(slide, {
          toValue: 0,
          useNativeDriver: true,
          bounciness: 4,
          speed: 18,
        }),
      ]).start();
    }
  }, [visible, fade, slide]);

  if (!visit) {
    return null;
  }

  const photos = getVisitPhotos(visit);
  const sheetMaxHeight = Math.min(windowHeight * 0.88, 720);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      {/* Full-screen dim — click outside the portrait column also closes */}
      <View style={styles.stage}>
        <Pressable
          style={styles.stageDismiss}
          onPress={onClose}
          accessibilityLabel="Dismiss"
        />

        <View style={[styles.column, { width: columnWidth }]}>
          <Animated.View style={[styles.backdrop, { opacity: fade }]}>
            <Pressable
              style={StyleSheet.absoluteFill}
              onPress={onClose}
              accessibilityLabel="Dismiss"
            />
          </Animated.View>

          <Animated.View
            style={[
              styles.sheet,
              {
                width: columnWidth,
                maxHeight: sheetMaxHeight,
                paddingBottom: Math.max(insets.bottom, 16),
                transform: [{ translateY: slide }],
              },
            ]}
          >
            <View style={styles.handleRow}>
              <View style={styles.handle} />
            </View>

            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.content}
              bounces={false}
              style={styles.scroll}
            >
              <View style={styles.titleRow}>
                <Text style={styles.shop}>{visit.shopName}</Text>
                <SyncStatusButton status={visit.syncStatus} size={18} />
              </View>

              <Text style={styles.meta}>
                {OUTCOME_LABELS[visit.outcome]} · {formatWhen(visit.createdAt)}
              </Text>

              {visit.note ? (
                <View style={styles.noteBlock}>
                  <Text style={styles.sectionLabel}>Notes</Text>
                  <Text style={styles.note}>{visit.note}</Text>
                </View>
              ) : (
                <Text style={styles.emptyNote}>No notes for this visit.</Text>
              )}

              {visit.lastSyncError ? (
                <View style={styles.errorBox}>
                  <Text style={styles.error}>
                    {visit.lastSyncError}
                    {visit.syncAttempts > 0
                      ? ` · attempt ${visit.syncAttempts}`
                      : ''}
                  </Text>
                </View>
              ) : null}

              <Text style={styles.sectionLabel}>
                Photos{photos.length > 0 ? ` · ${photos.length}` : ''}
              </Text>
              <PhotoCarouselWide
                uris={photos}
                initialIndex={initialPhotoIndex}
                height={220}
                viewportWidth={columnWidth - 32}
              />

              <View style={styles.actions}>
                {onEdit ? (
                  <Pressable
                    style={({ pressed }) => [
                      styles.actionBtn,
                      pressed && styles.actionPressed,
                    ]}
                    onPress={() => {
                      onClose();
                      onEdit(visit);
                    }}
                    accessibilityRole="button"
                    accessibilityLabel="Edit visit"
                  >
                    <EditIcon size={16} color={colors.ink} />
                    <Text style={styles.actionEditText}>Edit</Text>
                  </Pressable>
                ) : null}
                {onDelete ? (
                  <Pressable
                    style={({ pressed }) => [
                      styles.actionBtn,
                      styles.actionDelete,
                      pressed && styles.actionDeletePressed,
                    ]}
                    onPress={() => onDelete(visit)}
                    accessibilityRole="button"
                    accessibilityLabel="Delete visit"
                  >
                    <DeleteIcon size={16} color={colors.danger} />
                    <Text style={styles.actionDeleteText}>Delete</Text>
                  </Pressable>
                ) : null}
              </View>

              <Pressable style={styles.closeBtn} onPress={onClose}>
                <Text style={styles.closeText}>Close</Text>
              </Pressable>
            </ScrollView>
          </Animated.View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  stage: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.45)',
  },
  stageDismiss: {
    ...StyleSheet.absoluteFill,
  },
  column: {
    height: '100%',
    maxWidth: PORTRAIT_MAX_WIDTH,
    justifyContent: 'flex-end',
    zIndex: 2,
  },
  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(0,0,0,0.35)',
  },
  sheet: {
    backgroundColor: colors.bgElevated,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    borderWidth: 1,
    borderBottomWidth: 0,
    borderColor: colors.line,
    paddingHorizontal: 16,
    paddingTop: 8,
    alignSelf: 'center',
  },
  scroll: {
    flexGrow: 0,
  },
  handleRow: {
    alignItems: 'center',
    paddingBottom: 10,
  },
  handle: {
    width: 42,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.lineStrong,
  },
  content: {
    paddingBottom: 12,
    gap: 12,
  },
  titleRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
  },
  shop: {
    color: colors.ink,
    fontSize: 22,
    lineHeight: 28,
    fontFamily: fonts.display,
    letterSpacing: -0.4,
    flexShrink: 1,
  },
  meta: {
    color: colors.muted,
    fontSize: 13,
    fontFamily: fonts.body,
  },
  sectionLabel: {
    color: colors.accentInk,
    fontSize: 11,
    fontFamily: fonts.bodyBold,
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },
  noteBlock: {
    gap: 6,
  },
  note: {
    color: colors.inkSoft,
    fontSize: 15,
    lineHeight: 22,
    fontFamily: fonts.bodyRegular,
  },
  emptyNote: {
    color: colors.faint,
    fontSize: 13,
    fontFamily: fonts.bodyRegular,
  },
  errorBox: {
    backgroundColor: colors.dangerSoft,
    borderRadius: 10,
    padding: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 92, 122, 0.28)',
  },
  error: {
    color: colors.danger,
    fontSize: 12,
    fontFamily: fonts.bodySemi,
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    minHeight: 46,
    borderRadius: 12,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
  },
  actionPressed: {
    backgroundColor: colors.surfaceHover,
  },
  actionDelete: {
    backgroundColor: colors.dangerSoft,
    borderColor: 'rgba(255, 92, 122, 0.28)',
  },
  actionDeletePressed: {
    backgroundColor: 'rgba(255, 92, 122, 0.28)',
  },
  actionEditText: {
    color: colors.ink,
    fontFamily: fonts.bodyBold,
    fontSize: 14,
  },
  actionDeleteText: {
    color: colors.danger,
    fontFamily: fonts.bodyBold,
    fontSize: 14,
  },
  closeBtn: {
    alignItems: 'center',
    paddingVertical: 10,
  },
  closeText: {
    color: colors.muted,
    fontFamily: fonts.bodySemi,
    fontSize: 14,
  },
});
