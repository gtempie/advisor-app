import { View, Text, StyleSheet } from 'react-native';
import { colors, radius, shadow } from '../../lib/theme';

export default function KpiCard({ label, value, sub, deltaVal, style }) {
  const pos = deltaVal === undefined || deltaVal >= 0;
  return (
    <View style={[styles.card, style]}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
      {(sub || deltaVal !== undefined) && (
        <View style={styles.meta}>
          {deltaVal !== undefined && (
            <Text style={[styles.delta, { color: pos ? colors.green : colors.crimson }]}>
              {pos ? '↑' : '↓'} {Math.abs(deltaVal)}%
            </Text>
          )}
          {sub && <Text style={styles.sub}>{sub}</Text>}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: colors.bgElev,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 14,
    ...shadow.sm,
  },
  label: { fontSize: 10, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.8, color: colors.ink3, marginBottom: 4 },
  value: { fontSize: 26, fontWeight: '700', color: colors.ink, letterSpacing: -0.5 },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 },
  delta: { fontSize: 11, fontWeight: '700' },
  sub: { fontSize: 11, color: colors.ink3 },
});
