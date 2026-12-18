import type { ReactNode } from 'react';
import { Platform, StyleSheet, useWindowDimensions, View } from 'react-native';
import { colors } from '../theme/colors';

const PORTRAIT_MAX_WIDTH = 430;

/**
 * On wide/desktop web, keep a portrait mobile column (no device mockup).
 * Full height so the bottom action bar stays at the bottom of the viewport.
 */
export function PortraitLayout({ children }: { children: ReactNode }) {
  const { width, height } = useWindowDimensions();

  if (Platform.OS !== 'web') {
    return <>{children}</>;
  }

  const columnWidth = Math.min(PORTRAIT_MAX_WIDTH, width);

  return (
    <View style={[styles.stage, { minHeight: height, width }]}>
      <View style={[styles.column, { width: columnWidth, maxWidth: PORTRAIT_MAX_WIDTH }]}>
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  stage: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: colors.surfaceMuted,
  },
  column: {
    flex: 1,
    width: '100%',
    maxWidth: PORTRAIT_MAX_WIDTH,
    alignSelf: 'center',
    backgroundColor: colors.bg,
    overflow: 'hidden',
    borderLeftWidth: StyleSheet.hairlineWidth,
    borderRightWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
  },
});
