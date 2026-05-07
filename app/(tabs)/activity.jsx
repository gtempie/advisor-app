import { View, Text, FlatList, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { db } from '../../lib/instant';
import { colors } from '../../lib/theme';
import { useState } from 'react';

const TYPE_CONFIG = {
  call:    { emoji: '📞', bg: colors.orangeSoft, color: colors.orange, label: 'Call' },
  meeting: { emoji: '🤝', bg: colors.greenSoft,  color: colors.green,  label: 'Meeting' },
  email:   { emoji: '✉️', bg: colors.infoSoft,   color: colors.info,   label: 'Email' },
  task:    { emoji: '✅', bg: colors.amberSoft,  color: '#8B6500',     label: 'Task' },
};

export default function Activity() {
  const router = useRouter();
  const [filter, setFilter] = useState('all');

  const { data } = db.useQuery({ activities: {} });
  const activities = (data?.activities || []).sort((a, b) => (b.date || '').localeCompare(a.date || ''));

  const filtered = filter === 'all' ? activities : activities.filter(a => a.type === filter);
  const totalH = (activities.reduce((s, a) => s + (a.duration || 0), 0) / 60).toFixed(1);
  const billable = activities.filter(a => a.billable).length;

  const deleteActivity = (id) => {
    Alert.alert('Delete', 'Remove this activity?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => db.transact(db.tx.activities[id].delete()) },
    ]);
  };

  return (
    <View style={styles.screen}>
      {/* Stats */}
      <View style={styles.statsBar}>
        <View style={styles.statItem}>
          <Text style={styles.statVal}>{activities.length}</Text>
          <Text style={styles.statLabel}>Total</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statVal}>{totalH}h</Text>
          <Text style={styles.statLabel}>Logged</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statVal}>{billable}</Text>
          <Text style={styles.statLabel}>Billable</Text>
        </View>
        <TouchableOpacity style={styles.addBtn} onPress={() => router.push('/modal/log-activity')}>
          <Text style={styles.addBtnText}>+ Log</Text>
        </TouchableOpacity>
      </View>

      {/* Filter tabs */}
      <View style={styles.filterRow}>
        {[['all','All'], ['call','Calls'], ['meeting','Meet'], ['email','Email'], ['task','Tasks']].map(([k, l]) => (
          <TouchableOpacity key={k} style={[styles.filterBtn, filter === k && styles.filterBtnActive]} onPress={() => setFilter(k)}>
            <Text style={[styles.filterText, filter === k && styles.filterTextActive]}>{l}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={filtered}
        keyExtractor={item => String(item.id)}
        contentContainerStyle={{ padding: 16, gap: 10, paddingBottom: 32 }}
        ListEmptyComponent={<Text style={styles.empty}>No activities yet. Tap + Log to add one.</Text>}
        renderItem={({ item: a }) => {
          const cfg = TYPE_CONFIG[a.type] || TYPE_CONFIG.task;
          return (
            <TouchableOpacity
              style={styles.actCard}
              onLongPress={() => deleteActivity(a.id)}
              activeOpacity={0.85}
            >
              <View style={[styles.actIcon, { backgroundColor: cfg.bg }]}>
                <Text style={{ fontSize: 18 }}>{cfg.emoji}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Text style={styles.actContact}>{a.contact}</Text>
                  <View style={[styles.typePill, { backgroundColor: cfg.bg }]}>
                    <Text style={[styles.typePillText, { color: cfg.color }]}>{cfg.label}</Text>
                  </View>
                  {a.billable && (
                    <View style={[styles.typePill, { backgroundColor: colors.orangeSoft }]}>
                      <Text style={[styles.typePillText, { color: colors.orange }]}>Billable</Text>
                    </View>
                  )}
                </View>
                <Text style={styles.actOutcome} numberOfLines={2}>{a.outcome}</Text>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 }}>
                  <Text style={styles.actMeta}>⏱ {a.duration}m</Text>
                  <Text style={styles.actMeta}>{a.when}</Text>
                  <Text style={{ fontSize: 10, color: a.positive ? colors.green : colors.crimson, fontWeight: '600' }}>
                    {a.positive ? '✓ Positive' : '→ Follow up'}
                  </Text>
                </View>
              </View>
            </TouchableOpacity>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  statsBar: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: colors.bgElev, borderBottomWidth: 1, borderBottomColor: colors.line, paddingHorizontal: 16, paddingVertical: 12 },
  statItem: { alignItems: 'center' },
  statVal: { fontSize: 18, fontWeight: '700', color: colors.ink },
  statLabel: { fontSize: 10, color: colors.ink3 },
  addBtn: { marginLeft: 'auto', backgroundColor: colors.orange, paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20 },
  addBtnText: { color: 'white', fontWeight: '700', fontSize: 13 },
  filterRow: { flexDirection: 'row', gap: 6, paddingHorizontal: 14, paddingVertical: 10, backgroundColor: colors.bgElev, borderBottomWidth: 1, borderBottomColor: colors.line },
  filterBtn: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 16, backgroundColor: colors.bgSunken },
  filterBtnActive: { backgroundColor: colors.orangeSoft },
  filterText: { fontSize: 12, fontWeight: '600', color: colors.ink3 },
  filterTextActive: { color: colors.orange },
  actCard: { flexDirection: 'row', gap: 12, backgroundColor: colors.bgElev, borderRadius: 12, padding: 14, borderWidth: 1, borderColor: colors.line, alignItems: 'flex-start' },
  actIcon: { width: 40, height: 40, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  actContact: { fontSize: 14, fontWeight: '700', color: colors.ink },
  actOutcome: { fontSize: 12, color: colors.ink2, marginTop: 3, lineHeight: 17 },
  actMeta: { fontSize: 11, color: colors.ink3 },
  typePill: { paddingHorizontal: 7, paddingVertical: 2, borderRadius: 99 },
  typePillText: { fontSize: 10, fontWeight: '600' },
  empty: { textAlign: 'center', color: colors.ink3, marginTop: 40, fontSize: 14 },
});
