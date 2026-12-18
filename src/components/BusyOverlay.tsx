import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme/colors';
import { fonts } from '../theme/typography';
import { MotionLoader, type MotionKind } from './MotionLoader';
import { SkeletonBone } from './Skeleton';

type Props = {
  visible: boolean;
  kind?: MotionKind;
  label?: string;
};

/**
 * Full-bleed busy state: oxyn MotionLoader + skeleton bars.
 * Use when a screen/section is mutating (save, sync, delete).
 */
export function BusyOverlay({
  visible,
  kind = 'load',
  label = 'Working…',
}: Props) {
  if (!visible) {
    return null;
  }

  return (
    <View style={styles.overlay} accessibilityRole="progressbar" accessibilityLabel={label}>
      <View style={styles.panel}>
        <MotionLoader kind={kind} size={72} color={colors.accent} />
        <Text style={styles.label}>{label}</Text>
        <View style={styles.bones}>
          <SkeletonBone width="80%" height={10} radius={6} />
          <SkeletonBone width="56%" height={10} radius={6} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(10, 9, 9, 0.72)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 20,
    padding: 24,
  },
  panel: {
    width: '100%',
    maxWidth: 260,
    alignItems: 'center',
    gap: 14,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 18,
    paddingVertical: 22,
    paddingHorizontal: 18,
  },
  label: {
    color: colors.inkSoft,
    fontSize: 14,
    fontFamily: fonts.bodySemi,
    textAlign: 'center',
  },
  bones: {
    width: '100%',
    alignItems: 'center',
    gap: 8,
  },
});
