import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { db } from '../../lib/instant';
import { colors, radius } from '../../lib/theme';
import { uid, getInitials, randomColor } from '../../lib/utils';
import FormInput from '../../components/ui/FormInput';
import { useState } from 'react';

export default function AddClient() {
  const router = useRouter();
  const [form, setForm] = useState({ name: '', aum: '', revenue: '', risk: 'Moderate', tier: 'B', source: 'Referral', reviewDue: '', products: '' });
  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const save = async () => {
    if (!form.name.trim()) { Alert.alert('Required', 'Please enter a client name'); return; }
    await db.transact(db.tx.clients[uid()].update({
      name: form.name.trim(),
      initials: getInitials(form.name),
      aum: Number(form.aum) || 0,
      revenue: Number(form.revenue) || 0,
      risk: form.risk,
      tier: form.tier,
      source: form.source,
      reviewDue: form.reviewDue,
      products: form.products.split(',').map(s => s.trim()).filter(Boolean),
      lastContact: 'Today',
      joined: new Date().toISOString().slice(0, 7),
      color: randomColor(),
    }));
    router.back();
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <FormInput label="Full name *" value={form.name} onChangeText={v => set('name', v)} placeholder="e.g. Sarah van der Merwe" />
      <View style={styles.row}>
        <FormInput label="AUM (R)" value={form.aum} onChangeText={v => set('aum', v)} placeholder="2400000" keyboardType="numeric" style={{ flex: 1 }} />
        <FormInput label="Annual revenue (R)" value={form.revenue} onChangeText={v => set('revenue', v)} placeholder="28800" keyboardType="numeric" style={{ flex: 1 }} />
      </View>

      <View style={styles.group}>
        <Text style={styles.label}>Tier</Text>
        <View style={styles.optRow}>
          {['A', 'B', 'C'].map(t => (
            <TouchableOpacity key={t} style={[styles.opt, form.tier === t && styles.optActive]} onPress={() => set('tier', t)}>
              <Text style={[styles.optText, form.tier === t && styles.optTextActive]}>Tier {t}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.group}>
        <Text style={styles.label}>Risk profile</Text>
        <View style={styles.optRow}>
          {['Conservative', 'Moderate', 'Aggressive'].map(r => (
            <TouchableOpacity key={r} style={[styles.opt, form.risk === r && styles.optActive]} onPress={() => set('risk', r)}>
              <Text style={[styles.optText, form.risk === r && styles.optTextActive]}>{r}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.group}>
        <Text style={styles.label}>Source</Text>
        <View style={styles.optRow}>
          {['Referral', 'LinkedIn', 'Website', 'Cold outreach', 'Existing client'].map(s => (
            <TouchableOpacity key={s} style={[styles.opt, form.source === s && styles.optActive]} onPress={() => set('source', s)}>
              <Text style={[styles.optText, form.source === s && styles.optTextActive]}>{s}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <FormInput label="Review due date (e.g. 2026-06-12)" value={form.reviewDue} onChangeText={v => set('reviewDue', v)} placeholder="YYYY-MM-DD" />
      <FormInput label="Products (comma-separated)" value={form.products} onChangeText={v => set('products', v)} placeholder="Investment, Life, RA" />

      <TouchableOpacity style={styles.saveBtn} onPress={save}>
        <Text style={styles.saveBtnText}>Add client</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 16, gap: 16, paddingBottom: 40 },
  row: { flexDirection: 'row', gap: 12 },
  group: { gap: 8 },
  label: { fontSize: 12, fontWeight: '700', color: colors.ink2 },
  optRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  opt: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, backgroundColor: colors.bgSunken, borderWidth: 1, borderColor: colors.line },
  optActive: { backgroundColor: colors.orangeSoft, borderColor: colors.orange },
  optText: { fontSize: 13, color: colors.ink3, fontWeight: '500' },
  optTextActive: { color: colors.orange, fontWeight: '700' },
  saveBtn: { backgroundColor: colors.orange, borderRadius: radius.md, padding: 16, alignItems: 'center', marginTop: 8 },
  saveBtnText: { color: 'white', fontWeight: '700', fontSize: 16 },
});
