import { StyleSheet, View } from 'react-native';
import { ArcRings } from '../oxyn/arc-rings';
import { BarRing } from '../oxyn/bar-ring';
import { WaveBars } from '../oxyn/wave-bars';
import { colors } from '../theme/colors';
import type { MotionKind } from './motionKinds';

export type { MotionKind };

type Props = {
  kind: MotionKind;
  size?: number;
  color?: string;
};

/**
 * Web: real oxyn canvas loaders (https://oxyn.space).
 * Kind maps to the motion that best matches the wait.
 */
export function MotionLoader({
  kind,
  size = 72,
  color = colors.accent,
}: Props) {
  return (
    <View style={[styles.wrap, { width: size, height: size }]}>
      {kind === 'load' ? (
        <ArcRings
          animation="load"
          size={size}
          color={color}
          lines={3}
          speed={0.35}
          label="Loading visits"
        />
      ) : null}
      {kind === 'sync' ? (
        <BarRing
          animation="ping"
          size={size}
          color={color}
          bars={28}
          label="Syncing visits"
        />
      ) : null}
      {kind === 'save' ? (
        <WaveBars
          animation="write"
          size={size}
          color={color}
          bars={7}
          label="Saving visit"
        />
      ) : null}
      {kind === 'idle' ? (
        <WaveBars
          animation="idle"
          size={size}
          color={color}
          bars={7}
          maxHeight={Math.round(size * 0.42)}
          minHeight={Math.round(size * 0.12)}
          label="Ready"
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
});
