import { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import { colors } from '../theme/colors';
import type { MotionKind } from './motionKinds';

export type { MotionKind };

type Props = {
  kind: MotionKind;
  size?: number;
  color?: string;
};

/**
 * Native fallback when oxyn canvas loaders are unavailable.
 * Web uses MotionLoader.web.tsx with https://oxyn.space components.
 */
export function MotionLoader({
  kind,
  size = 72,
  color = colors.accent,
}: Props) {
  const pulse = useRef(new Animated.Value(0.35)).current;
  const spin = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const pulseLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: kind === 'idle' ? 1400 : 700,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 0.35,
          duration: kind === 'idle' ? 1400 : 700,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
      ]),
    );

    const spinLoop = Animated.loop(
      Animated.timing(spin, {
        toValue: 1,
        duration: kind === 'sync' ? 900 : 1400,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    );

    pulseLoop.start();
    if (kind === 'load' || kind === 'sync') {
      spinLoop.start();
    }

    return () => {
      pulseLoop.stop();
      spinLoop.stop();
    };
  }, [kind, pulse, spin]);

  const rotate = spin.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <View style={[styles.wrap, { width: size, height: size }]} accessibilityRole="progressbar">
      <Animated.View
        style={[
          styles.ring,
          {
            width: size * 0.72,
            height: size * 0.72,
            borderRadius: size * 0.36,
            borderColor: color,
            opacity: pulse,
            transform: kind === 'load' || kind === 'sync' ? [{ rotate }] : undefined,
          },
        ]}
      />
      <Animated.View
        style={[
          styles.core,
          {
            width: size * 0.22,
            height: size * 0.22,
            borderRadius: size * 0.11,
            backgroundColor: color,
            opacity: pulse,
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  ring: {
    borderWidth: 2,
    position: 'absolute',
  },
  core: {},
});
