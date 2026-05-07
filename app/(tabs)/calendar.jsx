import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { db } from '../../lib/instant';
import { useGoogleAuth, fetchGoogleEvents, createGoogleEvent, deleteGoogleEvent } from '../../lib/google-calendar';
import { colors } from '../../lib/theme';
import { uid } from '../../lib/utils';
import { useState, useEffect } from 'react';

const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const DAYS_SHORT = ['S','M','T','W','T','F','S'];

export default function Calendar() {
  const router = useRouter();
  const today = new Date();
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());
  const [selectedDay, setSelectedDay] = useState(today.getDate());
  const [googleToken, setGoogleToken] = useState(null);
  const [syncing, setSyncing] = useState(false);

  const { request, response, promptAsync } = useGoogleAuth();
  const { data } = db.useQuery({ calendarEvents: {} });
  const allEvents = data?.calendarEvents || [];

  // Handle Google OAuth response
  useEffect(() => {
    if (response?.type === 'success') {
      setGoogleToken(response.authentication?.accessToken);
    }
  }, [response]);

  // Sync from Google Calendar
  const syncFromGoogle = async () => {
    if (!googleToken) { promptAsync(); return; }
    setSyncing(true);
    try {
      const googleEvents = await fetchGoogleEvents(googleToken, year, month);
      const txns = googleEvents
        .filter(ge => !allEvents.find(e => e.googleEventId === ge.googleEventId))
        .map(ge => db.tx.calendarEvents[uid()].update(ge));
      if (txns.length) await db.transact(txns);
      Alert.alert('Synced', `${txns.length} new events from Google Calendar`);
    } catch (e) {
      Alert.alert('Sync failed', e.message);
    }
    setSyncing(false);
  };

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDay = new Date(year, month, 1).getDay();
  const cells = Array.from({ length: firstDay + daysInMonth }, (_, i) => i < firstDay ? null : i - firstDay + 1);

  const eventsForDay = (d) => {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    return allEvents.filter(e => e.date === dateStr).sort((a, b) => (a.time || '').localeCompare(b.time || ''));
  };

  const selectedDateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(selectedDay).padStart(2, '0')}`;
  const selectedEvents = eventsForDay(selectedDay);

  const deleteEvent = (ev) => {
    Alert.alert('Delete event', `Remove "${ev.title}"?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive', onPress: async () => {
          await db.transact(db.tx.calendarEvents[ev.id].delete());
          if (ev.googleEventId && googleToken) {
            deleteGoogleEvent(googleToken, ev.googleEventId).catch(() => {});
          }
        }
      },
    ]);
  };

  const prevMonth = () => { if (month === 0) { setYear(y => y - 1); setMonth(11); } else setMonth(m => m - 1); };
  const nextMonth = () => { if (month === 11) { setYear(y => y + 1); setMonth(0); } else setMonth(m => m + 1); };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={{ paddingBottom: 32 }}>
      {/* Month nav */}
      <View style={styles.monthNav}>
        <TouchableOpacity onPress={prevMonth} style={styles.navBtn}><Text style={styles.navArrow}>‹</Text></TouchableOpacity>
        <Text style={styles.monthTitle}>{MONTHS[month]} {year}</Text>
        <TouchableOpacity onPress={nextMonth} style={styles.navBtn}><Text style={styles.navArrow}>›</Text></TouchableOpacity>
        <TouchableOpacity
          style={[styles.syncBtn, syncing && { opacity: 0.5 }]}
          onPress={syncFromGoogle}
          disabled={syncing}
        >
          <Text style={styles.syncBtnText}>{googleToken ? (syncing ? 'Syncing…' : '↻ Sync Google') : '🔗 Connect Google'}</Text>
        </TouchableOpacity>
      </View>

      {/* Day headers */}
      <View style={styles.dayHeaders}>
        {DAYS_SHORT.map((d, i) => <Text key={i} style={styles.dayHeader}>{d}</Text>)}
      </View>

      {/* Calendar grid */}
      <View style={styles.grid}>
        {cells.map((d, i) => {
          if (!d) return <View key={i} style={styles.cell} />;
          const isToday = d === today.getDate() && month === today.getMonth() && year === today.getFullYear();
          const isSelected = d === selectedDay;
          const dayEvents = eventsForDay(d);
          return (
            <TouchableOpacity key={i} style={styles.cell} onPress={() => setSelectedDay(d)}>
              <View style={[styles.dayNum, isToday && styles.dayNumToday, isSelected && !isToday && styles.dayNumSelected]}>
                <Text style={[styles.dayNumText, isToday && styles.dayNumTextToday, isSelected && !isToday && styles.dayNumTextSelected]}>{d}</Text>
              </View>
              <View style={{ gap: 1 }}>
                {dayEvents.slice(0, 2).map((ev, j) => (
                  <View key={j} style={[styles.eventDot, { backgroundColor: ev.color || colors.orange }]} />
                ))}
                {dayEvents.length > 2 && <View style={[styles.eventDot, { backgroundColor: colors.ink4 }]} />}
              </View>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Selected day events */}
      <View style={styles.daySection}>
        <View style={styles.daySectionHead}>
          <Text style={styles.daySectionTitle}>{MONTHS[month]} {selectedDay}</Text>
          <TouchableOpacity style={styles.addBtn} onPress={() => router.push('/modal/add-event')}>
            <Text style={styles.addBtnText}>+ Add event</Text>
          </TouchableOpacity>
        </View>

        {selectedEvents.length === 0 ? (
          <Text style={styles.noEvents}>No events — tap + to add one</Text>
        ) : selectedEvents.map(ev => (
          <TouchableOpacity key={ev.id} style={styles.eventCard} onLongPress={() => deleteEvent(ev)}>
            <View style={[styles.eventBar, { backgroundColor: ev.color || colors.orange }]} />
            <View style={{ flex: 1 }}>
              <Text style={styles.eventTitle}>{ev.title}</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 3 }}>
                <Text style={styles.eventTime}>{ev.time}</Text>
                <View style={[styles.kindPill, { backgroundColor: KIND_BG[ev.kind] || colors.bgSunken }]}>
                  <Text style={[styles.kindText, { color: KIND_COLOR[ev.kind] || colors.ink3 }]}>{ev.kind}</Text>
                </View>
                {ev.googleEventId && <Text style={{ fontSize: 10, color: colors.info }}>📅 Google</Text>}
              </View>
            </View>
            <TouchableOpacity onPress={() => deleteEvent(ev)} style={styles.deleteBtn}>
              <Text style={styles.deleteBtnText}>✕</Text>
            </TouchableOpacity>
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
  );
}

const KIND_BG = { meeting: colors.greenSoft, call: colors.orangeSoft, review: colors.orangeSoft, task: colors.amberSoft };
const KIND_COLOR = { meeting: colors.green, call: colors.orange, review: colors.orange, task: '#8B6500' };

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  monthNav: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12, backgroundColor: colors.bgElev, borderBottomWidth: 1, borderBottomColor: colors.line },
  navBtn: { padding: 8 },
  navArrow: { fontSize: 24, color: colors.orange, fontWeight: '300' },
  monthTitle: { flex: 1, textAlign: 'center', fontSize: 16, fontWeight: '700', color: colors.ink },
  syncBtn: { backgroundColor: colors.infoSoft, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16 },
  syncBtnText: { fontSize: 11, fontWeight: '700', color: colors.info },
  dayHeaders: { flexDirection: 'row', backgroundColor: colors.bgElev, borderBottomWidth: 1, borderBottomColor: colors.line },
  dayHeader: { flex: 1, textAlign: 'center', padding: 8, fontSize: 11, fontWeight: '700', color: colors.ink3, textTransform: 'uppercase' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', backgroundColor: colors.bgElev },
  cell: { width: '14.28%', minHeight: 54, padding: 4, borderRightWidth: 1, borderBottomWidth: 1, borderColor: colors.line, alignItems: 'center' },
  dayNum: { width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center', marginBottom: 2 },
  dayNumToday: { backgroundColor: colors.orange },
  dayNumSelected: { backgroundColor: colors.orangeSoft },
  dayNumText: { fontSize: 13, color: colors.ink },
  dayNumTextToday: { color: 'white', fontWeight: '700' },
  dayNumTextSelected: { color: colors.orange, fontWeight: '700' },
  eventDot: { width: 5, height: 5, borderRadius: 3, marginVertical: 1 },
  daySection: { padding: 16 },
  daySectionHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  daySectionTitle: { fontSize: 17, fontWeight: '700', color: colors.ink },
  addBtn: { backgroundColor: colors.orange, paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20 },
  addBtnText: { color: 'white', fontWeight: '700', fontSize: 13 },
  noEvents: { color: colors.ink3, textAlign: 'center', paddingVertical: 24, fontSize: 14 },
  eventCard: { flexDirection: 'row', gap: 10, backgroundColor: colors.bgElev, borderRadius: 12, padding: 14, marginBottom: 8, borderWidth: 1, borderColor: colors.line, alignItems: 'center' },
  eventBar: { width: 3, height: '100%', borderRadius: 2, minHeight: 36 },
  eventTitle: { fontSize: 14, fontWeight: '600', color: colors.ink },
  eventTime: { fontSize: 12, color: colors.ink3, fontWeight: '600' },
  kindPill: { paddingHorizontal: 7, paddingVertical: 2, borderRadius: 99 },
  kindText: { fontSize: 10, fontWeight: '600' },
  deleteBtn: { padding: 8 },
  deleteBtnText: { fontSize: 16, color: colors.ink4 },
});
