import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { StyleSheet, Text, View } from 'react-native';
import { AppHeader } from '../components/AppHeader';
import { useVisits } from '../context/VisitsContext';
import { LogVisitScreen } from '../screens/LogVisitScreen';
import { TodayVisitsScreen } from '../screens/TodayVisitsScreen';
import { colors } from '../theme/colors';
import { fonts } from '../theme/typography';
import type { RootTabParamList } from './types';

const Tab = createBottomTabNavigator<RootTabParamList>();

function TabLabel({
  label,
  focused,
}: {
  label: string;
  focused: boolean;
}) {
  return (
    <Text style={[styles.tabLabel, focused && styles.tabLabelActive]}>
      {label}
    </Text>
  );
}

function TabIcon({ mark, focused }: { mark: string; focused: boolean }) {
  return (
    <View style={[styles.tabIcon, focused && styles.tabIconActive]}>
      <Text style={[styles.tabIconText, focused && styles.tabIconTextActive]}>
        {mark}
      </Text>
    </View>
  );
}

export function RootTabs() {
  const {
    agentName,
    isOnline,
    isSyncing,
    unsyncedCount,
    apiConfig,
    syncNow,
  } = useVisits();

  return (
    <View style={styles.root}>
      <AppHeader
        agentName={agentName}
        isOnline={isOnline}
        isSyncing={isSyncing}
        unsyncedCount={unsyncedCount}
        forceOffline={apiConfig.forceOffline}
        onRetrySync={() => void syncNow()}
      />
      <View style={styles.tabs}>
        <Tab.Navigator
          screenOptions={{
            headerShown: false,
            tabBarStyle: styles.tabBar,
            tabBarActiveTintColor: colors.accent,
            tabBarInactiveTintColor: colors.faint,
            tabBarHideOnKeyboard: true,
          }}
        >
          <Tab.Screen
            name="Today"
            component={TodayVisitsScreen}
            options={{
              title: 'Today',
              tabBarLabel: ({ focused }) => (
                <TabLabel label="Today" focused={focused} />
              ),
              tabBarIcon: ({ focused }) => (
                <TabIcon mark="◎" focused={focused} />
              ),
            }}
          />
          <Tab.Screen
            name="Log"
            component={LogVisitScreen}
            options={{
              title: 'Log visit',
              tabBarLabel: ({ focused }) => (
                <TabLabel label="Log visit" focused={focused} />
              ),
              tabBarIcon: ({ focused }) => (
                <TabIcon mark="＋" focused={focused} />
              ),
            }}
          />
        </Tab.Navigator>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  tabs: {
    flex: 1,
    minHeight: 0,
  },
  tabBar: {
    backgroundColor: colors.bgElevated,
    borderTopColor: colors.line,
    borderTopWidth: 1,
    height: 64,
    paddingTop: 6,
    paddingBottom: 8,
  },
  tabLabel: {
    fontSize: 11,
    fontFamily: fonts.bodySemi,
    color: colors.faint,
    marginTop: 2,
  },
  tabLabelActive: {
    color: colors.accent,
  },
  tabIcon: {
    width: 28,
    height: 28,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceMuted,
  },
  tabIconActive: {
    backgroundColor: colors.accentSoft,
  },
  tabIconText: {
    color: colors.faint,
    fontSize: 14,
    fontFamily: fonts.bodyBold,
  },
  tabIconTextActive: {
    color: colors.accent,
  },
});
