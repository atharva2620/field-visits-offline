import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { StyleSheet, View } from 'react-native';
import { AppHeader } from '../components/AppHeader';
import { FieldTabBar } from '../components/FieldTabBar';
import { useVisits } from '../context/VisitsContext';
import { LogVisitScreen } from '../screens/LogVisitScreen';
import { ProfileScreen } from '../screens/ProfileScreen';
import { SyncScreen } from '../screens/SyncScreen';
import { TodayVisitsScreen } from '../screens/TodayVisitsScreen';
import { colors } from '../theme/colors';
import { navigationRef } from './navigationRef';
import type { RootTabParamList } from './types';

const Tab = createBottomTabNavigator<RootTabParamList>();

export function RootTabs() {
  const {
    agentName,
    loading,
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
        loading={loading}
        isOnline={isOnline}
        isSyncing={isSyncing}
        unsyncedCount={unsyncedCount}
        forceOffline={apiConfig.forceOffline}
        onRetrySync={() => void syncNow()}
        onOpenSync={() => {
          if (navigationRef.isReady()) {
            navigationRef.navigate('Sync');
          }
        }}
      />
      <View style={styles.tabs}>
        <Tab.Navigator
          tabBar={(props) => <FieldTabBar {...props} />}
          screenOptions={{ headerShown: false }}
          initialRouteName="Today"
        >
          <Tab.Screen name="Today" component={TodayVisitsScreen} />
          <Tab.Screen name="Log" component={LogVisitScreen} />
          <Tab.Screen name="Profile" component={ProfileScreen} />
          <Tab.Screen
            name="Sync"
            component={SyncScreen}
            options={{
              // Reachable from the header sync control only.
              tabBarButton: () => null,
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
});
