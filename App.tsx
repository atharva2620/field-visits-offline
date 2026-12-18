import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import { VisitsProvider } from './src/context/VisitsContext';
import type { RootStackParamList } from './src/navigation/types';
import { LogVisitScreen } from './src/screens/LogVisitScreen';
import { TodayVisitsScreen } from './src/screens/TodayVisitsScreen';
import { colors } from './src/theme/colors';

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function App() {
  return (
    <VisitsProvider>
      <NavigationContainer>
        <StatusBar style="dark" />
        <Stack.Navigator
          screenOptions={{
            headerStyle: { backgroundColor: colors.bg },
            headerTintColor: colors.ink,
            headerShadowVisible: false,
            contentStyle: { backgroundColor: colors.bg },
          }}
        >
          <Stack.Screen
            name="TodayVisits"
            component={TodayVisitsScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="LogVisit"
            component={LogVisitScreen}
            options={{ title: 'New visit' }}
          />
        </Stack.Navigator>
      </NavigationContainer>
    </VisitsProvider>
  );
}
