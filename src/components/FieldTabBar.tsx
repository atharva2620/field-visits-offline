import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../theme/colors';
import { fonts } from '../theme/typography';
import { LogIcon, ProfileIcon, TodayIcon } from './NavIcons';

/**
 * Field-agent footer:
 * - Today: review the day's log
 * - Log (center FAB): primary capture action
 * - My Profile: visible placeholder (intentionally inert)
 */
export function FieldTabBar({ state, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const bottomPad = Math.max(insets.bottom, 10);

  const visibleRoutes = state.routes.filter((route) => route.name !== 'Sync');

  return (
    <View style={[styles.shell, { paddingBottom: bottomPad }]}>
      <View style={styles.bar}>
        {visibleRoutes.map((route) => {
          const index = state.routes.findIndex((r) => r.key === route.key);
          const focused = state.index === index;

          if (route.name === 'Log') {
            return (
              <Pressable
                key={route.key}
                onPress={() => {
                  navigation.navigate('Log', { visitId: undefined });
                }}
                accessibilityRole="button"
                accessibilityLabel="Log a visit"
                style={styles.centerSlot}
              >
                <View style={[styles.fab, focused && styles.fabFocused]}>
                  <LogIcon size={24} color={colors.white} />
                </View>
                <Text style={[styles.fabLabel, focused && styles.labelActive]}>
                  Log visit
                </Text>
              </Pressable>
            );
          }

          if (route.name === 'Profile') {
            return (
              <Pressable
                key={route.key}
                onPress={() => {
                  // Intentionally inert — profile is a non-working placeholder.
                }}
                accessibilityRole="button"
                accessibilityLabel="My Profile"
                accessibilityState={{ disabled: true }}
                style={styles.sideSlot}
              >
                <View style={styles.iconWrap}>
                  <ProfileIcon active={false} size={22} />
                </View>
                <Text style={styles.label}>My Profile</Text>
              </Pressable>
            );
          }

          return (
            <Pressable
              key={route.key}
              onPress={() => {
                const event = navigation.emit({
                  type: 'tabPress',
                  target: route.key,
                  canPreventDefault: true,
                });
                if (!focused && !event.defaultPrevented) {
                  navigation.navigate(route.name);
                }
              }}
              accessibilityRole="button"
              accessibilityState={focused ? { selected: true } : {}}
              accessibilityLabel="Today"
              style={styles.sideSlot}
            >
              <View style={styles.iconWrap}>
                <TodayIcon active={focused} size={22} />
              </View>
              <Text style={[styles.label, focused && styles.labelActive]}>
                Today
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  shell: {
    backgroundColor: colors.bgElevated,
    borderTopWidth: 1,
    borderTopColor: colors.line,
    paddingTop: 8,
  },
  bar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    minHeight: 58,
  },
  sideSlot: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingBottom: 2,
  },
  centerSlot: {
    flex: 1.15,
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 4,
    marginTop: -22,
  },
  fab: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: colors.bgElevated,
    shadowColor: colors.accent,
    shadowOpacity: 0.35,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
  },
  fabFocused: {
    backgroundColor: colors.accentHover,
  },
  fabLabel: {
    fontSize: 11,
    fontFamily: fonts.bodyBold,
    color: colors.faint,
  },
  iconWrap: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontSize: 11,
    fontFamily: fonts.bodySemi,
    color: colors.faint,
  },
  labelActive: {
    color: colors.accent,
  },
});
