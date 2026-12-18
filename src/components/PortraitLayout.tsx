import type { ReactNode } from 'react';
import { Platform, StyleSheet, useWindowDimensions, View } from 'react-native';
import { colors } from '../theme/colors';

export const PORTRAIT_MAX_WIDTH = 430;

/**
 * Wide web: portrait mobile column only — no device mockup.
 * Soft crimson glow mirrors id8devhub.com atmosphere.
 */
export function PortraitLayout({ children }: { children: ReactNode }) {
  const { width, height } = useWindowDimensions();

  if (Platform.OS !== 'web') {
    return <>{children}</>;
  }

  const columnWidth = Math.min(PORTRAIT_MAX_WIDTH, width);

  return (
    <View style={[styles.stage, { minHeight: height, width }]}>
      <View style={styles.glow} pointerEvents="none" />
      <View style={[styles.column, { width: columnWidth }]}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  stage: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: colors.black,
  },
  glow: {
    position: 'absolute',
    left: -80,
    bottom: -120,
    width: 360,
    height: 360,
    borderRadius: 180,
    backgroundColor: colors.accentGlow,
  },
  column: {
    flex: 1,
    maxWidth: PORTRAIT_MAX_WIDTH,
    width: '100%',
    alignSelf: 'center',
    backgroundColor: colors.bg,
    overflow: 'hidden',
    borderLeftWidth: StyleSheet.hairlineWidth,
    borderRightWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
  },
});
