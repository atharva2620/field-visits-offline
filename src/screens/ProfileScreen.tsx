import { StyleSheet, View } from 'react-native';
import { colors } from '../theme/colors';

/** Placeholder tab — intentionally empty and inert for this take-home. */
export function ProfileScreen() {
  return <View style={styles.safe} />;
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.bg,
  },
});
