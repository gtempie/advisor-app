import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { db } from '../../lib/instant';
import { colors, radius, shadow } from '../../lib/theme';
import { fmtR } from '../../lib/utils';
import Chip from '../../components/ui/Chip';

const STAGES = [
  { name: 'Lead', color: '#A89F92' },
  { name: 'Discovery', color: '#FFB81C' },
  { name: 'Proposal', color: '#F26522' },
  { name: 'Closing', color: '#D72E1C' },
  { name: 'Won', color: '#2E8B57' },
];

export default function Pipeline() {
  const router = useRouter();
  const { data } = db.useQuery({ deals: {} });
  const deals = data?.deals || [];

  const totalValue = deals.reduce((s, d) => s + (d.value || 0), 0);
  const weighted = deals.reduce((s, d) => s + (d.value || 0) * (d.probability || 0) / 100, 0);

  const moveStage = async (deal, newStage) => {
    await db.transact(db.tx.deals[deal.id].update({ stage: newStage }));
  };

  return (
    <View style={styles.screen}>
      {/* Summary strip */}
      <View style={styles.summary}>
        <View style={styles.summaryItem}>
          <Text style={styles.summaryVal}>{deals.length}</Text>
          <Text style={styles.summaryLabel}>Deals</Text>
        </View>
        <View style={styles.summaryDivider} />
        <View style={styles.summaryItem}>
          <Text style={styles.summaryVal}>{fmtR(totalValue)}</Text>
          <Text style={styles.summaryLabel}>Total value</Text>
        </View>
        <View style={styles.summaryDivider} />
        <View style={styles.summaryItem}>
          <Text style={styles.summaryVal}>{fmtR(weighted)}</Text>
          <Text style={styles.summaryLabel}>Weighted</Text>
        </View>
        <TouchableOpacity style={styles.addBtn} onPress={() => router.push('/modal/add-deal')}>
          <Text style={styles.addBtnText}>+ Deal</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 16, gap: 16, paddingBottom: 32 }}>
        {STAGES.map(stage => {
          const stageDeals = deals.filter(d => d.stage === stage.name);
          const stageTotal = stageDeals.reduce((s, d) => s + (d.value || 0), 0);
          return (
            <View key={stage.name}>
              <View style={styles.stageHeader}>
                <View style={[styles.stageDot, { backgroundColor: stage.color }]} />
                <Text style={styles.stageName}>{stage.name}</Text>
                <Chip label={String(stageDeals.length)} />
                <Text style={styles.stageTotal}>{fmtR(stageTotal)}</Text>
              </View>

              {stageDeals.map(deal => (
                <View key={deal.id} style={[styles.dealCard, { borderLeftColor: stage.color }]}>
                  <View style={styles.dealTop}>
                    <View>
                      <Text style={styles.dealName}>{deal.name}</Text>
                      <Text style={styles.dealProduct}>{deal.product}</Text>
                    </View>
                    {deal.hot && <Text style={{ fontSize: 18 }}>🔥</Text>}
                  </View>
                  <Text style={styles.dealValue}>{fmtR(deal.value)}</Text>
                  <View style={styles.dealMeta}>
                    <Chip label={deal.source} />
                    <Text style={styles.dealDays}>⏱ {deal.days}d</Text>
                    <Text style={[styles.dealProb, { color: stage.color }]}>{deal.probability}%</Text>
                  </View>
                  {/* Move stage buttons */}
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 8 }}>
                    <View style={{ flexDirection: 'row', gap: 6 }}>
                      {STAGES.filter(s => s.name !== stage.name).map(s => (
                        <TouchableOpacity
                          key={s.name}
                          onPress={() => moveStage(deal, s.name)}
                          style={[styles.moveBtn, { borderColor: s.color }]}
                        >
                          <Text style={[styles.moveBtnText, { color: s.color }]}>→ {s.name}</Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  </ScrollView>
                </View>
              ))}

              {stageDeals.length === 0 && (
                <Text style={styles.emptyStage}>No deals in {stage.name}</Text>
              )}
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  summary: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.bgElev, borderBottomWidth: 1, borderBottomColor: colors.line, padding: 14, gap: 12 },
  summaryItem: { alignItems: 'center' },
  summaryVal: { fontSize: 15, fontWeight: '700', color: colors.ink },
  summaryLabel: { fontSize: 10, color: colors.ink3, marginTop: 1 },
  summaryDivider: { width: 1, height: 28, backgroundColor: colors.line },
  addBtn: { marginLeft: 'auto', backgroundColor: colors.orange, paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20 },
  addBtnText: { color: 'white', fontWeight: '700', fontSize: 13 },
  stageHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  stageDot: { width: 10, height: 10, borderRadius: 3 },
  stageName: { fontSize: 13, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5, color: colors.ink2, flex: 1 },
  stageTotal: { fontSize: 12, color: colors.ink3, fontWeight: '600' },
  dealCard: { backgroundColor: colors.bgElev, borderRadius: 10, padding: 12, marginBottom: 8, borderLeftWidth: 3, borderWidth: 1, borderColor: colors.line, ...shadow.sm },
  dealTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 6 },
  dealName: { fontSize: 14, fontWeight: '700', color: colors.ink },
  dealProduct: { fontSize: 11, color: colors.ink3, marginTop: 2 },
  dealValue: { fontSize: 22, fontWeight: '700', color: colors.ink, letterSpacing: -0.5, marginBottom: 6 },
  dealMeta: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  dealDays: { fontSize: 11, color: colors.ink3 },
  dealProb: { fontSize: 12, fontWeight: '700', marginLeft: 'auto' },
  moveBtn: { borderWidth: 1, borderRadius: 6, paddingHorizontal: 8, paddingVertical: 4 },
  moveBtnText: { fontSize: 11, fontWeight: '600' },
  emptyStage: { color: colors.ink4, fontSize: 13, textAlign: 'center', paddingVertical: 12, fontStyle: 'italic' },
});
