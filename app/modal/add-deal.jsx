import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { db } from '../../lib/instant';
import { colors, radius } from '../../lib/theme';
import { uid } from '../../lib/utils';
import FormInput from '../../components/ui/FormInput';
import { useState } from 'react';

const STAGES = ['Lead', 'Discovery', 'Proposal', 'Closing', 'Won'];
const SOURCES = ['Referral', 'LinkedIn', 'Website', 'Cold outreach', 'Existing client'];

export default function AddDeal() {
  const router = useRouter();
  const [form, setForm] = useState({ name: '', product: '', value: '', stage: 'Lead', probability: '10', source: 'Referral', hot: false });
  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const save = async () => {
    if (!form.name.trim()) { Alert.alert('Required', 'Please enter a prospect name'); return; }
    await db.transact(db.tx.deals[uid()].update({
      name: form.name.trim(),
      product: form.product.trim(),
      value: Number(form.value) || 0,
      stage: form.stage,
      probability: Number(form.probability) || 10,
      source: form.source,
      hot: form.hot,
      days: 0,
    }));
    router.back();
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <FormInput label="Prospect / client name *" value={form.name} onChangeText={v => set('name', v)} placeholder="e.g. P. Naidoo" />
      <FormInput label="Product" value={form.product} onChangeText={v => set('product', v)} placeholder="e.g. Retirement annuity" />

      <View style={styles.row}>
        <FormInput label="Deal value (R)" value={form.value} onChangeText={v => set('value', v)} placeholder="480000" keyboardType="numeric" style={{ flex: 1 }} />
        <FormInput label="Probability (%)" value={form.probability} onChangeText={v => set('probability', v)} placeholder="10" keyboardType="numeric" style={{ flex: 1 }} />
      </View>

      <View style={styles.group}>
        <Text style={styles.label}>Stage</Text>
        <View style={styles.optRow}>
          {STAGES.map(s => (
            <TouchableOpacity key={s} style={[styles.opt, form.stage === s && styles.optActive]} onPress={() => set('stage', s)}>
              <Text style={[styles.optText, form.stage === s && styles.optTextActive]}>{s}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.group}>
        <Text style={styles.label}>Source</Text>
        <View style={styles.optRow}>
          {SOURCES.map(s => (
            <TouchableOpacity key={s} style={[styles.opt, form.source === s && styles.optActive]} onPress={() => set('source', s)}>
              <Text style={[styles.optText, form.source === s && styles.optTextActive]}>{s}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <TouchableOpacity style={[styles.hotToggle, form.hot && styles.hotToggleActive]} onPress={() => set('hot', !form.hot)}>
        <Text style={{ fontSize: 20 }}>🔥</Text>
        <Text style={[styles.hotText, form.hot && { color: colors.crimson }]}>
          {form.hot ? 'Hot deal — priority' : 'Mark as hot deal'}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.saveBtn} onPress={save}>
        <Text style={styles.saveBtnText}>Add deal</Text>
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
  hotToggle: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 14, borderRadius: 12, backgroundColor: colors.bgSunken, borderWidth: 1, borderColor: colors.line },
  hotToggleActive: { backgroundColor: colors.crimsonSoft, borderColor: colors.crimson },
  hotText: { fontSize: 14, fontWeight: '600', color: colors.ink2 },
  saveBtn: { backgroundColor: colors.orange, borderRadius: radius.md, padding: 16, alignItems: 'center', marginTop: 8 },
  saveBtnText: { color: 'white', fontWeight: '700', fontSize: 16 },
});
