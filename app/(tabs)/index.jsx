import { View, Text, ScrollView, TouchableOpacity, StyleSheet, RefreshControl } from 'react-native';
import { useRouter } from 'expo-router';
import { db } from '../../lib/instant';
import { colors } from '../../lib/theme';
import { fmtR } from '../../lib/utils';
import { SEED_CLIENTS, SEED_DEALS, SEED_ACTIVITIES, SEED_EVENTS } from '../../lib/seed';
import KpiCard from '../../components/ui/KpiCard';
import Card from '../../components/ui/Card';
import Chip from '../../components/ui/Chip';
import { useState, useEffect } from 'react';

export default function Dashboard() {
  const router = useRouter();
  const [refreshing, setRefreshing] = useState(false);
  const [seeded, setSeeded] = useState(false);

  const { data } = db.useQuery({
    clients: {},
    deals: {},
    activities: {},
    calendarEvents: {},
  });

  const clients = data?.clients || [];
  const deals = data?.deals || [];
  const activities = data?.activities || [];
  const events = data?.calendarEvents || [];

  // Seed data on first run
  useEffect(() => {
    if (!seeded && clients.length === 0 && deals.length === 0) {
      setSeeded(true);
      const txns = [
        ...SEED_CLIENTS.map(c => db.tx.clients[c.id].update(c)),
        ...SEED_DEALS.map(d => db.tx.deals[d.id].update(d)),
        ...SEED_ACTIVITIES.map(a => db.tx.activities[a.id].update(a)),
        ...SEED_EVENTS.map(e => db.tx.calendarEvents[e.id].update(e)),
      ];
      db.transact(txns);
    }
  }, [clients.length, deals.length]);

  const totalAUM = clients.reduce((s, c) => s + (c.aum || 0), 0);
  const totalRev = clients.reduce((s, c) => s + (c.revenue || 0), 0);
  const pipelineVal = deals.reduce((s, d) => s + (d.value || 0), 0);

  const todayStr = new Date().toISOString().slice(0, 10);
  const upcoming = events
    .filter(e => e.date >= todayStr)
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))
    .slice(0, 4);

  const onRefresh = async () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 600);
  };

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.orange} />}
    >
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Good morning</Text>
          <Text style={styles.title}>Thandi Mokoena</Text>
        </View>
        <TouchableOpacity style={styles.addBtn} onPress={() => router.push('/modal/add-deal')}>
          <Text style={styles.addBtnText}>+ New deal</Text>
        </TouchableOpacity>
      </View>

      {/* KPI row */}
      <View style={styles.kpiRow}>
        <KpiCard label="AUM" value={fmtR(totalAUM)} deltaVal={4.8} sub="vs last month" style={{ flex: 1 }} />
        <KpiCard label="Revenue MTD" value={fmtR(totalRev / 12)} deltaVal={12.4} sub="monthly" style={{ flex: 1 }} />
      </View>
      <View style={styles.kpiRow}>
        <KpiCard label="Clients" value={String(clients.length)} deltaVal={10} sub="+2 this month" style={{ flex: 1 }} />
        <KpiCard label="Pipeline" value={fmtR(pipelineVal)} deltaVal={-3.2} sub="total value" style={{ flex: 1 }} />
      </View>

      {/* Upcoming events */}
      <Card padded={false} style={styles.section}>
        <View style={styles.cardHead}>
          <Text style={styles.cardTitle}>This week</Text>
          <TouchableOpacity onPress={() => router.push('/modal/add-event')}>
            <Text style={styles.addLink}>+ Add event</Text>
          </TouchableOpacity>
        </View>
        {upcoming.length === 0 ? (
          <Text style={styles.empty}>No upcoming events</Text>
        ) : upcoming.map((ev, i) => (
          <View key={ev.id} style={[styles.eventRow, i > 0 && styles.borderTop]}>
            <View style={[styles.eventDot, { backgroundColor: ev.color || colors.orange }]} />
            <View style={{ flex: 1 }}>
              <Text style={styles.eventTitle}>{ev.title}</Text>
              <Text style={styles.eventMeta}>{ev.date} · {ev.time}</Text>
            </View>
            <Chip label={ev.priority} variant={ev.priority === 'high' ? 'crimson' : ev.priority === 'med' ? 'amber' : 'default'} />
          </View>
        ))}
      </Card>

      {/* Recent activity */}
      <Card padded={false} style={styles.section}>
        <View style={styles.cardHead}>
          <Text style={styles.cardTitle}>Recent activity</Text>
          <TouchableOpacity onPress={() => router.push('/modal/log-activity')}>
            <Text style={styles.addLink}>+ Log</Text>
          </TouchableOpacity>
        </View>
        {activities.slice(0, 4).map((a, i) => (
          <View key={a.id} style={[styles.actRow, i > 0 && styles.borderTop]}>
            <View style={[styles.actIcon, { backgroundColor: TYPE_BG[a.type] || colors.bgSunken }]}>
              <Text style={{ fontSize: 12 }}>{TYPE_EMOJI[a.type] || '📋'}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.actWith}>{a.contact}</Text>
              <Text style={styles.actOutcome} numberOfLines={1}>{a.outcome}</Text>
            </View>
            <Text style={styles.actWhen}>{a.when}</Text>
          </View>
        ))}
      </Card>

      {/* Quick actions */}
      <View style={styles.quickRow}>
        {[
          { label: 'Add client', emoji: '👤', route: '/modal/add-client' },
          { label: 'Log activity', emoji: '📞', route: '/modal/log-activity' },
          { label: 'New deal', emoji: '💼', route: '/modal/add-deal' },
          { label: 'Add event', emoji: '📅', route: '/modal/add-event' },
        ].map(q => (
          <TouchableOpacity key={q.label} style={styles.quickBtn} onPress={() => router.push(q.route)}>
            <Text style={styles.quickEmoji}>{q.emoji}</Text>
            <Text style={styles.quickLabel}>{q.label}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
  );
}

const TYPE_EMOJI = { call: '📞', meeting: '🤝', email: '✉️', task: '✅' };
const TYPE_BG = { call: colors.orangeSoft, meeting: colors.greenSoft, email: colors.infoSoft, task: colors.amberSoft };

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 16, gap: 12, paddingBottom: 32 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  greeting: { fontSize: 13, color: colors.ink3 },
  title: { fontSize: 22, fontWeight: '700', color: colors.ink, letterSpacing: -0.5 },
  addBtn: { backgroundColor: colors.orange, paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20 },
  addBtnText: { color: 'white', fontWeight: '700', fontSize: 13 },
  kpiRow: { flexDirection: 'row', gap: 10 },
  section: { marginTop: 4 },
  cardHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, paddingBottom: 10 },
  cardTitle: { fontSize: 15, fontWeight: '700', color: colors.ink },
  addLink: { fontSize: 13, color: colors.orange, fontWeight: '600' },
  empty: { padding: 16, color: colors.ink3, textAlign: 'center', fontSize: 13 },
  eventRow: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, paddingHorizontal: 16 },
  eventDot: { width: 3, height: 36, borderRadius: 2 },
  eventTitle: { fontSize: 13, fontWeight: '600', color: colors.ink },
  eventMeta: { fontSize: 11, color: colors.ink3, marginTop: 2 },
  borderTop: { borderTopWidth: 1, borderTopColor: colors.line },
  actRow: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, paddingHorizontal: 16 },
  actIcon: { width: 32, height: 32, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  actWith: { fontSize: 13, fontWeight: '600', color: colors.ink },
  actOutcome: { fontSize: 11, color: colors.ink3, marginTop: 1 },
  actWhen: { fontSize: 10, color: colors.ink4 },
  quickRow: { flexDirection: 'row', gap: 10 },
  quickBtn: { flex: 1, backgroundColor: colors.bgElev, borderWidth: 1, borderColor: colors.line, borderRadius: 12, padding: 12, alignItems: 'center', gap: 6 },
  quickEmoji: { fontSize: 22 },
  quickLabel: { fontSize: 10, fontWeight: '600', color: colors.ink2, textAlign: 'center' },
});
