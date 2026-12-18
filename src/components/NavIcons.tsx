import { StyleSheet, View } from 'react-native';
import { colors } from '../theme/colors';

type IconProps = {
  active?: boolean;
  color?: string;
  size?: number;
};

export function TodayIcon({ active, color, size = 22 }: IconProps) {
  const stroke = color ?? (active ? colors.accent : colors.faint);
  return (
    <View style={[styles.box, { width: size, height: size }]}>
      <View style={[styles.todayOuter, { borderColor: stroke }]}>
        <View style={[styles.todayLine, { backgroundColor: stroke, width: size * 0.45 }]} />
        <View style={[styles.todayLine, { backgroundColor: stroke, width: size * 0.55 }]} />
        <View style={[styles.todayLine, { backgroundColor: stroke, width: size * 0.35 }]} />
      </View>
    </View>
  );
}

export function LogIcon({ color = colors.white, size = 22 }: IconProps) {
  const bar = Math.max(2, Math.round(size * 0.12));
  const len = size * 0.45;
  return (
    <View style={[styles.box, { width: size, height: size }]}>
      <View
        style={[
          styles.plusH,
          { width: len, height: bar, backgroundColor: color, borderRadius: bar },
        ]}
      />
      <View
        style={[
          styles.plusV,
          { width: bar, height: len, backgroundColor: color, borderRadius: bar },
        ]}
      />
    </View>
  );
}

export function SyncIcon({ active, color, size = 22 }: IconProps) {
  const stroke = color ?? (active ? colors.accent : colors.faint);
  return (
    <View style={[styles.box, { width: size, height: size }]}>
      <View
        style={[
          styles.syncRing,
          {
            width: size * 0.78,
            height: size * 0.78,
            borderRadius: size * 0.39,
            borderColor: stroke,
          },
        ]}
      />
      <View
        style={[
          styles.syncArrow,
          {
            borderTopColor: stroke,
            borderRightColor: stroke,
            top: size * 0.12,
            right: size * 0.12,
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  todayOuter: {
    width: '88%',
    height: '88%',
    borderWidth: 1.5,
    borderRadius: 5,
    paddingHorizontal: 4,
    paddingVertical: 4,
    justifyContent: 'center',
    gap: 2.5,
  },
  todayLine: {
    height: 1.5,
    borderRadius: 1,
    opacity: 0.95,
  },
  plusH: {
    position: 'absolute',
  },
  plusV: {
    position: 'absolute',
  },
  syncRing: {
    borderWidth: 1.8,
    borderRightColor: 'transparent',
  },
  syncArrow: {
    position: 'absolute',
    width: 6,
    height: 6,
    borderTopWidth: 1.8,
    borderRightWidth: 1.8,
    transform: [{ rotate: '45deg' }],
  },
});
