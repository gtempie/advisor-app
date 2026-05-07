import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { colors, radius } from '../../lib/theme';

const SECTIONS = [
  {
    title: 'Business',
    items: [
      { emoji: '📊', label: 'Reports & Analytics', desc: 'Trends, revenue, sources' },
      { emoji: '🎯', label: 'Financial Planning', desc: 'Retirement projections' },
    ],
  },
  {
    title: 'Clients',
    items: [
      { emoji: '✅', label: 'Compliance', desc: 'FAIS, FICA, fit & proper' },
      { emoji: '📋', label: 'Onboarding', desc: 'New client step-by-step' },
      { emoji: '⭐', label: 'Referrals', desc: 'Track & thank referrers' },
    ],
  },
  {
    title: 'Account',
    items: [
      { emoji: '⚙️', label: 'Settings', desc: 'Profile, API key, theme', route: '/modal/settings' },
    ],
  },
];

export default function More() {
  const router = useRouter();

  return (
    <ScrollView style={styles.screen} contentContainerStyle={{ paddingBottom: 40 }}>
      {/* Branding header */}
      <View style={styles.brandHeader}>
        <View style={styles.logoMark}>
          <Text style={styles.logoLetter}>i</Text>
        </View>
        <View>
          <Text style={styles.brandName}>Innovative</Text>
          <Text style={styles.brandSub}>ADVISOR OS</Text>
        </View>
      </View>

      {SECTIONS.map(section => (
        <View key={section.title} style={styles.section}>
          <Text style={styles.sectionTitle}>{section.title}</Text>
          <View style={styles.sectionCard}>
            {section.items.map((item, i) => (
              <TouchableOpacity
                key={item.label}
                style={[styles.item, i > 0 && styles.itemBorder]}
                onPress={() => item.route && router.push(item.route)}
              >
                <Text style={styles.itemEmoji}>{item.emoji}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={styles.itemLabel}>{item.label}</Text>
                  <Text style={styles.itemDesc}>{item.desc}</Text>
                </View>
                <Text style={styles.chevron}>›</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      ))}

      <Text style={styles.version}>Innovative Advisor OS · v1.0 · Powered by InstantDB</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  brandHeader: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 24, paddingBottom: 16 },
  logoMark: { width: 48, height: 48, borderRadius: 14, backgroundColor: colors.orange, alignItems: 'center', justifyContent: 'center' },
  logoLetter: { color: 'white', fontSize: 28, fontStyle: 'italic', fontWeight: '600' },
  brandName: { fontSize: 20, fontWeight: '800', color: colors.ink, letterSpacing: -0.5 },
  brandSub: { fontSize: 11, fontWeight: '700', letterSpacing: 1.5, color: colors.orange },
  section: { paddingHorizontal: 16, marginBottom: 20 },
  sectionTitle: { fontSize: 12, fontWeight: '700', color: colors.ink3, textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 8 },
  sectionCard: { backgroundColor: colors.bgElev, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.line, overflow: 'hidden' },
  item: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16 },
  itemBorder: { borderTopWidth: 1, borderTopColor: colors.line },
  itemEmoji: { fontSize: 22, width: 32, textAlign: 'center' },
  itemLabel: { fontSize: 15, fontWeight: '600', color: colors.ink },
  itemDesc: { fontSize: 12, color: colors.ink3, marginTop: 2 },
  chevron: { fontSize: 20, color: colors.ink4, fontWeight: '300' },
  version: { textAlign: 'center', fontSize: 11, color: colors.ink4, marginTop: 8 },
});
