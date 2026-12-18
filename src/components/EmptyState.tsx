import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme/colors';
import { fonts } from '../theme/typography';
import { MotionLoader } from './MotionLoader';

export function EmptyState({
  title,
  body,
}: {
  title: string;
  body: string;
}) {
  return (
    <View style={styles.wrap}>
      <MotionLoader kind="idle" size={64} color={colors.accent} />
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.body}>{body}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    paddingVertical: 28,
    paddingHorizontal: 4,
    gap: 10,
    alignItems: 'flex-start',
  },
  title: {
    color: colors.ink,
    fontSize: 22,
    fontFamily: fonts.display,
    letterSpacing: -0.4,
    marginTop: 4,
  },
  body: {
    color: colors.muted,
    fontSize: 14,
    lineHeight: 22,
    fontFamily: fonts.bodyRegular,
    maxWidth: 300,
  },
});
