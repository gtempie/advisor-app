import { View, Text, StyleSheet } from 'react-native';
import { colors, radius } from '../../lib/theme';

const VARIANTS = {
  default: { bg: colors.bgSunken, text: colors.ink2 },
  orange: { bg: colors.orangeSoft, text: colors.orange },
  amber: { bg: colors.amberSoft, text: '#8B6500' },
  crimson: { bg: colors.crimsonSoft, text: colors.crimson },
  green: { bg: colors.greenSoft, text: colors.green },
  info: { bg: colors.infoSoft, text: colors.info },
};

export default function Chip({ label, variant = 'default', style }) {
  const v = VARIANTS[variant] || VARIANTS.default;
  return (
    <View style={[styles.chip, { backgroundColor: v.bg }, style]}>
      <Text style={[styles.text, { color: v.text }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: radius.full,
    alignSelf: 'flex-start',
  },
  text: { fontSize: 11, fontWeight: '600' },
});
