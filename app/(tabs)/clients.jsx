import { View, Text, FlatList, TouchableOpacity, TextInput, StyleSheet, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { db } from '../../lib/instant';
import { colors, radius } from '../../lib/theme';
import { fmtR } from '../../lib/utils';
import Avatar from '../../components/ui/Avatar';
import Chip from '../../components/ui/Chip';
import { useState } from 'react';

export default function Clients() {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [tierFilter, setTierFilter] = useState('All');

  const { data } = db.useQuery({ clients: {} });
  const allClients = data?.clients || [];

  const filtered = allClients.filter(c => {
    const matchSearch = !search || c.name?.toLowerCase().includes(search.toLowerCase());
    const matchTier = tierFilter === 'All' || c.tier === tierFilter;
    return matchSearch && matchTier;
  });

  const totalAUM = allClients.reduce((s, c) => s + (c.aum || 0), 0);

  const deleteClient = (id, name) => {
    Alert.alert('Delete client', `Remove ${name}?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => db.transact(db.tx.clients[id].delete()) },
    ]);
  };

  return (
    <View style={styles.screen}>
      {/* Stats bar */}
      <View style={styles.statsBar}>
        <Text style={styles.stat}><Text style={styles.statVal}>{allClients.length}</Text> clients</Text>
        <Text style={styles.stat}><Text style={styles.statVal}>{fmtR(totalAUM)}</Text> AUM</Text>
        <TouchableOpacity style={styles.addBtn} onPress={() => router.push('/modal/add-client')}>
          <Text style={styles.addBtnText}>+ Client</Text>
        </TouchableOpacity>
      </View>

      {/* Search */}
      <View style={styles.searchBar}>
        <Text style={styles.searchIcon}>🔍</Text>
        <TextInput
          style={styles.searchInput}
          placeholder="Search clients…"
          placeholderTextColor={colors.ink4}
          value={search}
          onChangeText={setSearch}
        />
      </View>

      {/* Tier filter */}
      <View style={styles.filterRow}>
        {['All', 'A', 'B', 'C'].map(t => (
          <TouchableOpacity
            key={t}
            style={[styles.filterBtn, tierFilter === t && styles.filterBtnActive]}
            onPress={() => setTierFilter(t)}
          >
            <Text style={[styles.filterText, tierFilter === t && styles.filterTextActive]}>
              {t === 'All' ? 'All' : `Tier ${t}`}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={filtered}
        keyExtractor={item => String(item.id)}
        contentContainerStyle={{ padding: 16, gap: 10, paddingBottom: 32 }}
        ListEmptyComponent={<Text style={styles.empty}>No clients found</Text>}
        renderItem={({ item: c }) => (
          <TouchableOpacity
            style={styles.clientCard}
            onLongPress={() => deleteClient(c.id, c.name)}
            activeOpacity={0.7}
          >
            <Avatar initials={c.initials || '?'} size={44} color={c.color} />
            <View style={{ flex: 1 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Text style={styles.clientName}>{c.name}</Text>
                <Chip label={`Tier ${c.tier}`} variant={c.tier === 'A' ? 'orange' : c.tier === 'B' ? 'amber' : 'default'} />
              </View>
              <Text style={styles.clientProducts}>{(c.products || []).join(' · ')}</Text>
              <View style={{ flexDirection: 'row', gap: 16, marginTop: 6 }}>
                <Text style={styles.clientStat}>{fmtR(c.aum)} AUM</Text>
                <Text style={styles.clientStat}>Rev: {fmtR(c.revenue)}</Text>
              </View>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={styles.reviewDue}>Review</Text>
              <Text style={styles.reviewDate}>{c.reviewDue?.slice(5) || '—'}</Text>
              <Text style={[styles.riskBadge, { color: RISK_COLOR[c.risk] || colors.ink3 }]}>{c.risk}</Text>
            </View>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const RISK_COLOR = { Conservative: colors.green, Moderate: colors.amber, Aggressive: colors.crimson };

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  statsBar: { flexDirection: 'row', alignItems: 'center', gap: 16, backgroundColor: colors.bgElev, borderBottomWidth: 1, borderBottomColor: colors.line, paddingHorizontal: 16, paddingVertical: 12 },
  stat: { fontSize: 13, color: colors.ink3 },
  statVal: { fontWeight: '700', color: colors.ink },
  addBtn: { marginLeft: 'auto', backgroundColor: colors.orange, paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20 },
  addBtnText: { color: 'white', fontWeight: '700', fontSize: 13 },
  searchBar: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.bgElev, borderBottomWidth: 1, borderBottomColor: colors.line, paddingHorizontal: 16, paddingVertical: 10, gap: 8 },
  searchIcon: { fontSize: 16 },
  searchInput: { flex: 1, fontSize: 14, color: colors.ink },
  filterRow: { flexDirection: 'row', gap: 8, paddingHorizontal: 16, paddingVertical: 10, backgroundColor: colors.bgElev, borderBottomWidth: 1, borderBottomColor: colors.line },
  filterBtn: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: 20, backgroundColor: colors.bgSunken },
  filterBtnActive: { backgroundColor: colors.orangeSoft },
  filterText: { fontSize: 12, fontWeight: '600', color: colors.ink3 },
  filterTextActive: { color: colors.orange },
  clientCard: { flexDirection: 'row', gap: 12, backgroundColor: colors.bgElev, borderRadius: 12, padding: 14, borderWidth: 1, borderColor: colors.line, alignItems: 'flex-start' },
  clientName: { fontSize: 14, fontWeight: '700', color: colors.ink },
  clientProducts: { fontSize: 11, color: colors.ink3, marginTop: 2 },
  clientStat: { fontSize: 12, color: colors.ink2, fontWeight: '600' },
  reviewDue: { fontSize: 10, color: colors.ink4 },
  reviewDate: { fontSize: 13, fontWeight: '700', color: colors.ink2 },
  riskBadge: { fontSize: 10, fontWeight: '600', marginTop: 4 },
  empty: { textAlign: 'center', color: colors.ink3, marginTop: 40, fontSize: 14 },
});
