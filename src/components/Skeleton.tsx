import { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, View, type ViewStyle } from 'react-native';
import { colors } from '../theme/colors';

type BoneProps = {
  width?: number | `${number}%`;
  height?: number;
  radius?: number;
  style?: ViewStyle;
};

/** Pulsing bone used to assemble screen/card skeletons. */
export function SkeletonBone({
  width = '100%',
  height = 12,
  radius = 8,
  style,
}: BoneProps) {
  const pulse = useRef(new Animated.Value(0.38)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 0.85,
          duration: 750,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 0.38,
          duration: 750,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [pulse]);

  return (
    <Animated.View
      style={[
        styles.bone,
        {
          width,
          height,
          borderRadius: radius,
          opacity: pulse,
        },
        style,
      ]}
    />
  );
}

type VisitCardSkeletonProps = {
  count?: number;
};

/** Mirrors VisitCard: title left, photo right, sync/edit row. */
export function VisitCardSkeleton({ count = 3 }: VisitCardSkeletonProps) {
  return (
    <View style={styles.list} accessibilityLabel="Loading visits">
      {Array.from({ length: count }).map((_, index) => (
        <View key={`visit-skel-${index}`} style={styles.card}>
          <View style={styles.cardRow}>
            <View style={styles.cardDetails}>
              <SkeletonBone width="72%" height={18} radius={6} />
              <SkeletonBone width="48%" height={12} radius={6} />
              <SkeletonBone width="90%" height={12} radius={6} />
              <View style={styles.chipRow}>
                <SkeletonBone width={72} height={22} radius={999} />
                <SkeletonBone width={58} height={22} radius={999} />
              </View>
            </View>
            <SkeletonBone width={104} height={104} radius={14} />
          </View>
        </View>
      ))}
    </View>
  );
}

/** Log Visit form placeholder while edit data resolves. */
export function LogFormSkeleton() {
  return (
    <View style={styles.form} accessibilityLabel="Loading visit form">
      <SkeletonBone width="40%" height={22} radius={6} />
      <SkeletonBone width="70%" height={12} radius={6} />
      <SkeletonBone height={48} radius={12} />
      <View style={styles.chipRow}>
        <SkeletonBone width={96} height={36} radius={999} />
        <SkeletonBone width={96} height={36} radius={999} />
        <SkeletonBone width={96} height={36} radius={999} />
      </View>
      <SkeletonBone height={96} radius={12} />
      <SkeletonBone height={140} radius={14} />
      <SkeletonBone height={52} radius={14} />
    </View>
  );
}

/** Sync screen hero + waiting list placeholder. */
export function SyncPanelSkeleton() {
  return (
    <View style={styles.syncWrap} accessibilityLabel="Loading sync">
      <View style={styles.syncHero}>
        <SkeletonBone width={64} height={36} radius={8} />
        <SkeletonBone width="55%" height={14} radius={6} />
        <SkeletonBone width="90%" height={12} radius={6} />
        <SkeletonBone height={48} radius={12} />
      </View>
      <VisitCardSkeleton count={2} />
    </View>
  );
}

const styles = StyleSheet.create({
  bone: {
    backgroundColor: colors.surfaceHover,
  },
  list: {
    gap: 0,
  },
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.line,
    borderWidth: 1,
    borderRadius: 16,
    padding: 14,
    marginBottom: 12,
  },
  cardRow: {
    flexDirection: 'row',
    gap: 12,
  },
  cardDetails: {
    flex: 1,
    gap: 10,
    minWidth: 0,
    paddingTop: 2,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 2,
  },
  form: {
    paddingHorizontal: 16,
    paddingTop: 8,
    gap: 14,
  },
  syncWrap: {
    paddingHorizontal: 16,
    gap: 12,
  },
  syncHero: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 16,
    padding: 16,
    gap: 12,
    marginBottom: 4,
  },
});
