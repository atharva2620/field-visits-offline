import {
  Manrope_400Regular,
  Manrope_500Medium,
  Manrope_600SemiBold,
  Manrope_700Bold,
} from '@expo-google-fonts/manrope';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, View } from 'react-native';
import { MotionLoader } from './src/components/MotionLoader';
import { PortraitLayout } from './src/components/PortraitLayout';
import { VisitsProvider } from './src/context/VisitsContext';
import type { RootStackParamList } from './src/navigation/types';
import { LogVisitScreen } from './src/screens/LogVisitScreen';
import { TodayVisitsScreen } from './src/screens/TodayVisitsScreen';
import { colors } from './src/theme/colors';
import { fonts } from './src/theme/typography';

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function App() {
  const [fontsLoaded] = useFonts({
    Manrope_400Regular,
    Manrope_500Medium,
    Manrope_600SemiBold,
    Manrope_700Bold,
  });

  if (!fontsLoaded) {
    return (
      <View style={styles.boot}>
        <MotionLoader kind="load" size={96} color={colors.accent} />
      </View>
    );
  }

  return (
    <VisitsProvider>
      <PortraitLayout>
        <NavigationContainer>
          <StatusBar style="light" />
          <Stack.Navigator
            screenOptions={{
              headerStyle: { backgroundColor: colors.bg },
              headerTintColor: colors.ink,
              headerTitleStyle: {
                fontFamily: fonts.displaySemi,
                fontSize: 17,
                color: colors.ink,
              },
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
      </PortraitLayout>
    </VisitsProvider>
  );
}

const styles = StyleSheet.create({
  boot: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.bg,
  },
});
