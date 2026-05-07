import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Alert, Linking } from 'react-native';
import { useRouter } from 'expo-router';
import { db } from '../../lib/instant';
import { useGoogleAuth } from '../../lib/google-calendar';
import { colors, radius } from '../../lib/theme';
import FormInput from '../../components/ui/FormInput';
import { useState, useEffect } from 'react';

export default function Settings() {
  const router = useRouter();
  const [advisorName, setAdvisorName] = useState('');
  const [googleToken, setGoogleToken] = useState(null);
  const [claudeKey, setClaudeKey] = useState('');

  const { response, promptAsync } = useGoogleAuth();

  useEffect(() => {
    if (response?.type === 'success') {
      setGoogleToken(response.authentication?.accessToken);
    }
  }, [response]);

  const disconnectGoogle = () => {
    Alert.alert('Disconnect Google Calendar', 'Remove Google Calendar connection?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Disconnect', style: 'destructive', onPress: () => setGoogleToken(null) },
    ]);
  };

  const clearAllData = () => {
    Alert.alert(
      'Clear all data',
      'This will permanently delete all clients, deals, activities, and events from your account. This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear everything', style: 'destructive', onPress: async () => {
            const { data } = await db.queryOnce({ clients: {}, deals: {}, activities: {}, calendarEvents: {} });
            const txns = [
              ...(data.clients || []).map(c => db.tx.clients[c.id].delete()),
              ...(data.deals || []).map(d => db.tx.deals[d.id].delete()),
              ...(data.activities || []).map(a => db.tx.activities[a.id].delete()),
              ...(data.calendarEvents || []).map(e => db.tx.calendarEvents[e.id].delete()),
            ];
            if (txns.length) await db.transact(txns);
            Alert.alert('Done', 'All data cleared. Restart the app to re-seed demo data.');
          }
        },
      ]
    );
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      {/* Profile */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Profile</Text>
        <View style={styles.card}>
          <FormInput
            label="Your name"
            value={advisorName}
            onChangeText={setAdvisorName}
            placeholder="e.g. John Smith"
          />
        </View>
      </View>

      {/* Google Calendar */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Google Calendar</Text>
        <View style={styles.card}>
          {googleToken ? (
            <>
              <View style={styles.connectedRow}>
                <Text style={{ fontSize: 20 }}>📅</Text>
                <View style={{ flex: 1 }}>
                  <Text style={styles.connectedLabel}>Google Calendar connected</Text>
                  <Text style={styles.connectedSub}>Events sync to and from your Google Calendar</Text>
                </View>
                <View style={styles.connectedBadge}>
                  <Text style={styles.connectedBadgeText}>Live</Text>
                </View>
              </View>
              <TouchableOpacity style={styles.disconnectBtn} onPress={disconnectGoogle}>
                <Text style={styles.disconnectBtnText}>Disconnect Google Calendar</Text>
              </TouchableOpacity>
            </>
          ) : (
            <>
              <Text style={styles.settingDesc}>
                Connect your Google Calendar to sync events between this app and Google Calendar.
              </Text>
              <TouchableOpacity style={styles.connectBtn} onPress={() => promptAsync()}>
                <Text style={{ fontSize: 18 }}>🔗</Text>
                <Text style={styles.connectBtnText}>Connect Google Calendar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.helpLink}
                onPress={() => Linking.openURL('https://console.cloud.google.com/')}
              >
                <Text style={styles.helpLinkText}>Need to set up Google Cloud? Tap here →</Text>
              </TouchableOpacity>
            </>
          )}
        </View>
      </View>

      {/* AI */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>AI Assistant</Text>
        <View style={styles.card}>
          <Text style={styles.settingDesc}>
            Add your Anthropic API key to enable AI-powered insights and recommendations.
          </Text>
          <FormInput
            label="Anthropic API key"
            value={claudeKey}
            onChangeText={setClaudeKey}
            placeholder="sk-ant-..."
            secureTextEntry
          />
          <TouchableOpacity
            style={styles.helpLink}
            onPress={() => Linking.openURL('https://console.anthropic.com/')}
          >
            <Text style={styles.helpLinkText}>Get an API key at console.anthropic.com →</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* About */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>About</Text>
        <View style={styles.card}>
          <View style={styles.aboutRow}>
            <Text style={styles.aboutLabel}>App</Text>
            <Text style={styles.aboutVal}>Innovative Advisor OS</Text>
          </View>
          <View style={[styles.aboutRow, styles.aboutRowBorder]}>
            <Text style={styles.aboutLabel}>Version</Text>
            <Text style={styles.aboutVal}>1.0.0</Text>
          </View>
          <View style={[styles.aboutRow, styles.aboutRowBorder]}>
            <Text style={styles.aboutLabel}>Database</Text>
            <Text style={styles.aboutVal}>InstantDB (real-time sync)</Text>
          </View>
        </View>
      </View>

      {/* Danger zone */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.crimson }]}>Danger zone</Text>
        <View style={[styles.card, { borderColor: colors.crimson }]}>
          <Text style={styles.settingDesc}>
            Permanently delete all clients, deals, activities, and events. Cannot be undone.
          </Text>
          <TouchableOpacity style={styles.dangerBtn} onPress={clearAllData}>
            <Text style={styles.dangerBtnText}>Clear all data</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 16, gap: 20, paddingBottom: 40 },
  section: { gap: 8 },
  sectionTitle: { fontSize: 12, fontWeight: '700', color: colors.ink3, textTransform: 'uppercase', letterSpacing: 0.8 },
  card: { backgroundColor: colors.bgElev, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.line, padding: 16, gap: 12 },
  settingDesc: { fontSize: 13, color: colors.ink3, lineHeight: 19 },
  connectedRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  connectedLabel: { fontSize: 14, fontWeight: '600', color: colors.ink },
  connectedSub: { fontSize: 12, color: colors.ink3, marginTop: 2 },
  connectedBadge: { backgroundColor: colors.greenSoft, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 99 },
  connectedBadgeText: { fontSize: 11, fontWeight: '700', color: colors.green },
  connectBtn: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: colors.infoSoft, padding: 14, borderRadius: 12 },
  connectBtnText: { fontSize: 14, fontWeight: '600', color: colors.info },
  disconnectBtn: { backgroundColor: colors.bgSunken, padding: 12, borderRadius: 10, alignItems: 'center', borderWidth: 1, borderColor: colors.line },
  disconnectBtnText: { fontSize: 13, fontWeight: '600', color: colors.crimson },
  helpLink: { paddingVertical: 4 },
  helpLinkText: { fontSize: 12, color: colors.info, textDecorationLine: 'underline' },
  aboutRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 4 },
  aboutRowBorder: { borderTopWidth: 1, borderTopColor: colors.line, paddingTop: 12, marginTop: 4 },
  aboutLabel: { fontSize: 13, color: colors.ink3 },
  aboutVal: { fontSize: 13, fontWeight: '600', color: colors.ink },
  dangerBtn: { backgroundColor: colors.crimsonSoft, padding: 14, borderRadius: 12, alignItems: 'center' },
  dangerBtnText: { fontSize: 14, fontWeight: '700', color: colors.crimson },
});
