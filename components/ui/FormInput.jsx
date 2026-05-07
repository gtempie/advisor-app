import { View, Text, TextInput, StyleSheet } from 'react-native';
import { colors, radius } from '../../lib/theme';

export default function FormInput({ label, value, onChangeText, placeholder, keyboardType, multiline, numberOfLines, style }) {
  return (
    <View style={[styles.group, style]}>
      {label && <Text style={styles.label}>{label}</Text>}
      <TextInput
        style={[styles.input, multiline && styles.multiline]}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.ink4}
        keyboardType={keyboardType}
        multiline={multiline}
        numberOfLines={numberOfLines}
        autoCapitalize="none"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  group: { gap: 6 },
  label: { fontSize: 12, fontWeight: '700', color: colors.ink2 },
  input: {
    backgroundColor: colors.bgSunken,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.md,
    padding: 10,
    fontSize: 14,
    color: colors.ink,
  },
  multiline: { minHeight: 80, textAlignVertical: 'top' },
});
