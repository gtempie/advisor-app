import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { db } from '../../lib/instant';
import { useGoogleAuth, createGoogleEvent } from '../../lib/google-calendar';
import { colors, radius } from '../../lib/theme';
import { uid, todayStr } from '../../lib/utils';
import FormInput from '../../components/ui/FormInput';
import { useState, useEffect } from 'react';

const KINDS = ['meeting', 'call', 'review', 'task'];
const KIND_LABELS = { meeting: 'Meeting', call: 'Call', review: 'Review', task: 'Task' };
const KIND_EMOJI = { meeting: '🤝', call: '📞', review: '📋', task: '✅' };
const KIND_COLORS = { meeting: colors.green, call: colors.orange, review: colors.orange, task: '#8B6500' };

export default function AddEvent() {
  const router = useRouter();
  const [form, setForm] = useState({
    title: '',
    date: todayStr(),
    time: '09:00',
    kind: 'meeting',
    notes: '',
    syncToGoogle: false,
  });
  const [googleToken, setGoogleToken] = useState(null);
  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const { request, response, promptAsync } = useGoogleAuth();

  useEffect(() => {
    if (response?.type === 'success') {
      const token = response.authentication?.accessToken;
      setGoogleToken(token);
      set('syncToGoogle', true);
    }
  }, [response]);

  const save = async () => {
    if (!form.title.trim()) { Alert.alert('Required', 'Please enter an event title'); return; }
    if (!form.date.match(/^\d{4}-\d{2}-\d{2}$/)) { Alert.alert('Invalid date', 'Use YYYY-MM-DD format'); return; }

    const color = KIND_COLORS[form.kind] || colors.orange;
    const eventData = {
      title: form.title.trim(),
      date: form.date,
      time: form.time,
      kind: form.kind,
      notes: form.notes.trim(),
      color,
    };

    let googleEventId = null;
    if (form.syncToGoogle && googleToken) {
      try {
        const ge = await createGoogleEvent(googleToken, eventData);
        googleEventId = ge.id;
      } catch (e) {
        Alert.alert('Google sync failed', 'Event saved locally only. ' + e.message);
      }
    }

    await db.transact(db.tx.calendarEvents[uid()].update({
      ...eventData,
      ...(googleEventId ? { googleEventId } : {}),
    }));
    router.back();
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <FormInput label="Event title *" value={form.title} onChangeText={v => set('title', v)} placeholder="e.g. Annual review with Sarah" />

      <View style={styles.row}>
        <FormInput label="Date (YYYY-MM-DD)" value={form.date} onChangeText={v => set('date', v)} placeholder="2026-06-15" style={{ flex: 1 }} />
        <FormInput label="Time (HH:MM)" value={form.time} onChangeText={v => set('time', v)} placeholder="09:00" style={{ flex: 1 }} />
      </View>

      <View style={styles.group}>
        <Text style={styles.label}>Event type</Text>
        <View style={styles.optRow}>
          {KINDS.map(k => (
            <TouchableOpacity key={k} style={[styles.opt, form.kind === k && styles.optActive]} onPress={() => set('kind', k)}>
              <Text style={{ fontSize: 16 }}>{KIND_EMOJI[k]}</Text>
              <Text style={[styles.optText, form.kind === k && styles.optTextActive]}>{KIND_LABELS[k]}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <FormInput label="Notes (optional)" value={form.notes} onChangeText={v => set('notes', v)} placeholder="Agenda, location, prep notes..." multiline numberOfLines={3} />

      {/* Google Calendar sync */}
      <View style={styles.googleSection}>
        <Text style={styles.label}>Google Calendar</Text>
        {googleToken ? (
          <TouchableOpacity
            style={[styles.googleToggle, form.syncToGoogle && styles.googleToggleActive]}
            onPress={() => set('syncToGoogle', !form.syncToGoogle)}
          >
            <Text style={{ fontSize: 18 }}>📅</Text>
            <Text style={[styles.googleToggleText, form.syncToGoogle && { color: colors.info }]}>
              {form.syncToGoogle ? 'Will sync to Google Calendar' : 'Skip Google sync'}
            </Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity style={styles.connectBtn} onPress={() => promptAsync()}>
            <Text style={{ fontSize: 18 }}>🔗</Text>
            <Text style={styles.connectBtnText}>Connect Google Calendar to sync</Text>
          </TouchableOpacity>
        )}
      </View>

      <TouchableOpacity style={styles.saveBtn} onPress={save}>
        <Text style={styles.saveBtnText}>Add event</Text>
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
  googleSection: { gap: 8 },
  googleToggle: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 14, borderRadius: 12, backgroundColor: colors.bgSunken, borderWidth: 1, borderColor: colors.line },
  googleToggleActive: { backgroundColor: colors.infoSoft, borderColor: colors.info },
  googleToggleText: { fontSize: 14, fontWeight: '600', color: colors.ink2 },
  connectBtn: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 14, borderRadius: 12, backgroundColor: colors.infoSoft, borderWidth: 1, borderColor: colors.info },
  connectBtnText: { fontSize: 14, fontWeight: '600', color: colors.info },
  saveBtn: { backgroundColor: colors.orange, borderRadius: radius.md, padding: 16, alignItems: 'center', marginTop: 8 },
  saveBtnText: { color: 'white', fontWeight: '700', fontSize: 16 },
});
