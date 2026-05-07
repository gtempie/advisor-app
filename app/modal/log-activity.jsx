import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { db } from '../../lib/instant';
import { colors, radius } from '../../lib/theme';
import { uid } from '../../lib/utils';
import FormInput from '../../components/ui/FormInput';
import { useState } from 'react';

const TYPES = ['call', 'meeting', 'email', 'task'];
const TYPE_LABELS = { call: 'Call', meeting: 'Meeting', email: 'Email', task: 'Task' };
const TYPE_EMOJI = { call: '📞', meeting: '🤝', email: '✉️', task: '✅' };

export default function LogActivity() {
  const router = useRouter();
  const [form, setForm] = useState({
    type: 'call',
    contact: '',
    outcome: '',
    duration: '30',
    billable: false,
    positive: true,
    when: new Date().toISOString().slice(0, 10),
  });
  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const save = async () => {
    if (!form.contact.trim()) { Alert.alert('Required', 'Please enter a contact name'); return; }
    if (!form.outcome.trim()) { Alert.alert('Required', 'Please enter an outcome / notes'); return; }
    await db.transact(db.tx.activities[uid()].update({
      type: form.type,
      contact: form.contact.trim(),
      outcome: form.outcome.trim(),
      duration: Number(form.duration) || 30,
      billable: form.billable,
      positive: form.positive,
      when: form.when,
      date: form.when,
    }));
    router.back();
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <View style={styles.group}>
        <Text style={styles.label}>Activity type</Text>
        <View style={styles.optRow}>
          {TYPES.map(t => (
            <TouchableOpacity key={t} style={[styles.opt, form.type === t && styles.optActive]} onPress={() => set('type', t)}>
              <Text style={{ fontSize: 16 }}>{TYPE_EMOJI[t]}</Text>
              <Text style={[styles.optText, form.type === t && styles.optTextActive]}>{TYPE_LABELS[t]}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <FormInput label="Contact / client name *" value={form.contact} onChangeText={v => set('contact', v)} placeholder="e.g. Sarah van der Merwe" />
      <FormInput label="Outcome / notes *" value={form.outcome} onChangeText={v => set('outcome', v)} placeholder="Discussed retirement plan options..." multiline numberOfLines={3} />

      <View style={styles.row}>
        <FormInput label="Duration (minutes)" value={form.duration} onChangeText={v => set('duration', v)} placeholder="30" keyboardType="numeric" style={{ flex: 1 }} />
        <FormInput label="Date" value={form.when} onChangeText={v => set('when', v)} placeholder="YYYY-MM-DD" style={{ flex: 1 }} />
      </View>

      <View style={styles.toggleRow}>
        <TouchableOpacity style={[styles.toggle, form.billable && styles.toggleActive]} onPress={() => set('billable', !form.billable)}>
          <Text style={styles.toggleEmoji}>💰</Text>
          <Text style={[styles.toggleText, form.billable && { color: colors.orange }]}>
            {form.billable ? 'Billable' : 'Not billable'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity style={[styles.toggle, form.positive && styles.toggleGreen]} onPress={() => set('positive', !form.positive)}>
          <Text style={styles.toggleEmoji}>{form.positive ? '✓' : '→'}</Text>
          <Text style={[styles.toggleText, form.positive && { color: colors.green }]}>
            {form.positive ? 'Positive outcome' : 'Needs follow-up'}
          </Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={styles.saveBtn} onPress={save}>
        <Text style={styles.saveBtnText}>Log activity</Text>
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
  optRow: { flexDirection: 'row', gap: 8 },
  opt: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 10, borderRadius: 12, backgroundColor: colors.bgSunken, borderWidth: 1, borderColor: colors.line },
  optActive: { backgroundColor: colors.orangeSoft, borderColor: colors.orange },
  optText: { fontSize: 12, color: colors.ink3, fontWeight: '600' },
  optTextActive: { color: colors.orange, fontWeight: '700' },
  toggleRow: { gap: 10 },
  toggle: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 14, borderRadius: 12, backgroundColor: colors.bgSunken, borderWidth: 1, borderColor: colors.line },
  toggleActive: { backgroundColor: colors.orangeSoft, borderColor: colors.orange },
  toggleGreen: { backgroundColor: colors.greenSoft, borderColor: colors.green },
  toggleEmoji: { fontSize: 18, width: 24, textAlign: 'center' },
  toggleText: { fontSize: 14, fontWeight: '600', color: colors.ink2 },
  saveBtn: { backgroundColor: colors.orange, borderRadius: radius.md, padding: 16, alignItems: 'center', marginTop: 8 },
  saveBtnText: { color: 'white', fontWeight: '700', fontSize: 16 },
});
