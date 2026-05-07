import { View, StyleSheet } from 'react-native';
import { colors, radius, shadow } from '../../lib/theme';

export default function Card({ children, style, padded = true }) {
  return (
    <View style={[styles.card, padded && styles.padded, style]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.bgElev,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    ...shadow.sm,
  },
  padded: {
    padding: 16,
  },
});
