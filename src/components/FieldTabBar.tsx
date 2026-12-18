import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useVisits } from '../context/VisitsContext';
import { colors } from '../theme/colors';
import { fonts } from '../theme/typography';
import { LogIcon, SyncIcon, TodayIcon } from './NavIcons';

/**
 * Field-agent footer:
 * - Today: review the day's log
 * - Log (center FAB): primary capture action
 * - Sync: upload / retry / connection tools
 */
export function FieldTabBar({ state, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const { unsyncedCount, isSyncing } = useVisits();
  const bottomPad = Math.max(insets.bottom, 10);

  return (
    <View style={[styles.shell, { paddingBottom: bottomPad }]}>
      <View style={styles.bar}>
        {state.routes.map((route, index) => {
          const focused = state.index === index;
          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });
            if (!focused && !event.defaultPrevented) {
              navigation.navigate(route.name);
            }
          };

          if (route.name === 'Log') {
            return (
              <Pressable
                key={route.key}
                onPress={() => {
                  // Fresh log entry — clear any edit params from a prior session.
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

          const isSync = route.name === 'Sync';
          const label = route.name === 'Today' ? 'Today' : 'Sync';

          return (
            <Pressable
              key={route.key}
              onPress={onPress}
              accessibilityRole="button"
              accessibilityState={focused ? { selected: true } : {}}
              accessibilityLabel={
                isSync && unsyncedCount > 0
                  ? `Sync, ${unsyncedCount} waiting`
                  : label
              }
              style={styles.sideSlot}
            >
              <View style={styles.iconWrap}>
                {route.name === 'Today' ? (
                  <TodayIcon active={focused} size={22} />
                ) : (
                  <SyncIcon active={focused || unsyncedCount > 0} size={22} />
                )}
                {isSync && unsyncedCount > 0 ? (
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>
                      {unsyncedCount > 9 ? '9+' : unsyncedCount}
                    </Text>
                  </View>
                ) : null}
                {isSync && isSyncing && unsyncedCount === 0 ? (
                  <View style={styles.liveDot} />
                ) : null}
              </View>
              <Text style={[styles.label, focused && styles.labelActive]}>
                {label}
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
  badge: {
    position: 'absolute',
    top: -4,
    right: -8,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    paddingHorizontal: 4,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: colors.bgElevated,
  },
  badgeText: {
    color: colors.white,
    fontSize: 9,
    fontFamily: fonts.bodyBold,
  },
  liveDot: {
    position: 'absolute',
    top: -2,
    right: -2,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.warning,
    borderWidth: 1.5,
    borderColor: colors.bgElevated,
  },
});
