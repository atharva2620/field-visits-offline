import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { Platform, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { colors } from '../theme/colors';
import { fonts } from '../theme/typography';

const PHONE_WIDTH = 390;
const PHONE_MAX_HEIGHT = 844;

/**
 * On web/desktop, lock the product into a portrait phone frame
 * even when the browser window is landscape.
 */
export function PhoneShell({ children }: { children: ReactNode }) {
  const { width, height } = useWindowDimensions();

  if (Platform.OS !== 'web') {
    return <>{children}</>;
  }

  const frameHeight = Math.min(PHONE_MAX_HEIGHT, Math.max(640, height - 64));
  const scale =
    width < PHONE_WIDTH + 48
      ? Math.max(0.72, (width - 24) / PHONE_WIDTH)
      : 1;

  return (
    <LinearGradient
      colors={[colors.stageTop, colors.stageBottom]}
      start={{ x: 0.1, y: 0 }}
      end={{ x: 0.9, y: 1 }}
      style={[styles.stage, { minHeight: height, width }]}
    >
      <View style={styles.glow} pointerEvents="none" />
      <Text style={styles.stageLabel}>Field Visits · mobile preview</Text>
      <View
        style={[
          styles.bezel,
          {
            width: PHONE_WIDTH,
            height: frameHeight,
            transform: [{ scale }],
          },
        ]}
      >
        <View style={styles.notch} />
        <View style={styles.screen}>{children}</View>
        <View style={styles.homeIndicator} />
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  stage: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 24,
    paddingHorizontal: 16,
  },
  glow: {
    position: 'absolute',
    width: 420,
    height: 420,
    borderRadius: 210,
    backgroundColor: colors.stageGlow,
    top: 120,
  },
  stageLabel: {
    position: 'absolute',
    top: 28,
    color: 'rgba(255,255,255,0.55)',
    fontFamily: fonts.bodySemi,
    fontSize: 12,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  bezel: {
    backgroundColor: colors.bezel,
    borderRadius: 40,
    borderWidth: 2,
    borderColor: colors.bezelRim,
    padding: 10,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.35,
    shadowRadius: 28,
    shadowOffset: { width: 0, height: 18 },
  },
  notch: {
    alignSelf: 'center',
    width: 108,
    height: 28,
    borderRadius: 16,
    backgroundColor: '#05080C',
    marginBottom: 6,
    zIndex: 2,
  },
  screen: {
    flex: 1,
    borderRadius: 30,
    overflow: 'hidden',
    backgroundColor: colors.bg,
  },
  homeIndicator: {
    alignSelf: 'center',
    width: 118,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.28)',
    marginTop: 8,
  },
});
