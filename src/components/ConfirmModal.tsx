import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme/colors';
import { fonts } from '../theme/typography';
import { MotionLoader } from './MotionLoader';
import { SkeletonBone } from './Skeleton';

type Props = {
  visible: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: 'default' | 'danger';
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
};

/**
 * In-app confirm sheet — same pattern as food-delivery apps:
 * dimmed backdrop, compact card, primary + secondary actions.
 */
export function ConfirmModal({
  visible,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  tone = 'default',
  busy = false,
  onConfirm,
  onCancel,
}: Props) {
  const destructive = tone === 'danger';

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={busy ? undefined : onCancel}
      statusBarTranslucent
    >
      <View style={styles.backdrop}>
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={busy ? undefined : onCancel}
          accessibilityLabel="Dismiss"
        />
        <View style={styles.card} accessibilityRole="summary">
          {busy ? (
            <View style={styles.busyBlock}>
              <MotionLoader
                kind={destructive ? 'sync' : 'save'}
                size={56}
                color={destructive ? colors.danger : colors.accent}
              />
              <Text style={styles.title}>{title}</Text>
              <View style={styles.busyBones}>
                <SkeletonBone width="88%" height={10} radius={6} />
                <SkeletonBone width="64%" height={10} radius={6} />
              </View>
            </View>
          ) : (
            <>
              <Text style={styles.title}>{title}</Text>
              <Text style={styles.message}>{message}</Text>
            </>
          )}

          <View style={styles.actions}>
            <Pressable
              style={[styles.btn, styles.btnGhost]}
              onPress={onCancel}
              disabled={busy}
              accessibilityRole="button"
              accessibilityLabel={cancelLabel}
            >
              <Text style={styles.btnGhostText}>{cancelLabel}</Text>
            </Pressable>

            <Pressable
              style={[
                styles.btn,
                destructive ? styles.btnDanger : styles.btnPrimary,
                busy && styles.btnBusy,
              ]}
              onPress={onConfirm}
              disabled={busy}
              accessibilityRole="button"
              accessibilityLabel={confirmLabel}
            >
              {busy ? (
                <MotionLoader kind="save" size={22} color={colors.white} />
              ) : (
                <Text style={styles.btnPrimaryText}>{confirmLabel}</Text>
              )}
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.72)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  card: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: colors.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.line,
    paddingHorizontal: 18,
    paddingTop: 20,
    paddingBottom: 16,
    gap: 10,
  },
  busyBlock: {
    alignItems: 'center',
    gap: 12,
    paddingVertical: 6,
  },
  busyBones: {
    width: '100%',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    color: colors.ink,
    fontSize: 18,
    fontFamily: fonts.displaySemi,
    letterSpacing: -0.3,
  },
  message: {
    color: colors.muted,
    fontSize: 14,
    lineHeight: 21,
    fontFamily: fonts.bodyRegular,
    marginBottom: 6,
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
  btn: {
    flex: 1,
    height: 46,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnGhost: {
    backgroundColor: colors.surfaceMuted,
    borderWidth: 1,
    borderColor: colors.line,
  },
  btnGhostText: {
    color: colors.inkSoft,
    fontFamily: fonts.bodyBold,
    fontSize: 14,
  },
  btnPrimary: {
    backgroundColor: colors.accent,
  },
  btnDanger: {
    backgroundColor: colors.danger,
  },
  btnPrimaryText: {
    color: colors.white,
    fontFamily: fonts.bodyBold,
    fontSize: 14,
  },
  btnBusy: {
    opacity: 0.85,
  },
});
