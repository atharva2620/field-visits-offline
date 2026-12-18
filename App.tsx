import {
  Manrope_400Regular,
  Manrope_500Medium,
  Manrope_600SemiBold,
  Manrope_700Bold,
} from '@expo-google-fonts/manrope';
import { NavigationContainer, DarkTheme } from '@react-navigation/native';
import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { MotionLoader } from './src/components/MotionLoader';
import { PortraitLayout } from './src/components/PortraitLayout';
import { VisitsProvider } from './src/context/VisitsContext';
import { navigationRef } from './src/navigation/navigationRef';
import { RootTabs } from './src/navigation/RootTabs';
import { colors } from './src/theme/colors';

const navTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: colors.bg,
    card: colors.bgElevated,
    text: colors.ink,
    border: colors.line,
    primary: colors.accent,
  },
};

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
    <SafeAreaProvider>
      <VisitsProvider>
        <PortraitLayout>
          <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
            <NavigationContainer ref={navigationRef} theme={navTheme}>
              <StatusBar style="light" />
              <RootTabs />
            </NavigationContainer>
          </SafeAreaView>
        </PortraitLayout>
      </VisitsProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  boot: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.bg,
  },
  safe: {
    flex: 1,
    backgroundColor: colors.bg,
  },
});
