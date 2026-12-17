import React, { useCallback, useEffect, useState } from 'react';
import { Modal, Platform, ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, Button, Chip, SegmentedButtons, Text, TextInput } from 'react-native-paper';
import { Card, ScreenShell } from '../../components/AppUI';
import { colors, radius } from '../../theme/tokens';
import { useDarkOverrides } from '../../theme/darkStyles';
import { API_BASE as BASE_URL, getEmployeeCode } from '../../config/api';

export default function RewardsEngagementScreen({ onBack }: { onBack?: () => void }) {
  const empCode = getEmployeeCode();
  const dk = useDarkOverrides();
  const [tab, setTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<any>(null);

  const [kudosModal, setKudosModal] = useState(false);
  const [toEmployeeId, setToEmployeeId] = useState('');
  const [badgeName, setBadgeName] = useState('Team Player');
  const [kudosMessage, setKudosMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadOverview = useCallback(() => {
    setLoading(true);
    fetch(`${BASE_URL}/rewards/overview?employeeId=${encodeURIComponent(empCode)}`)
      .then((r) => r.json())
      .then((json) => {
        if (json?.success && json?.data) {
          setData(json.data);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [empCode]);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  const handleSendKudos = async () => {
    if (!toEmployeeId || !kudosMessage.trim()) return;
    setSubmitting(true);
    try {
      const res = await fetch(`${BASE_URL}/rewards/kudos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fromEmployeeId: empCode,
          toEmployeeId,
          badgeName,
          message: kudosMessage.trim(),
          points: 25,
        }),
      });
      const json = await res.json();
      if (json?.success) {
        setKudosModal(false);
        setKudosMessage('');
        setToEmployeeId('');
        loadOverview();
      }
    } catch {
      // ignore
    } finally {
      setSubmitting(false);
    }
  };

  const handleVote = async (pollId: number, optionIndex: number) => {
    try {
      const res = await fetch(`${BASE_URL}/rewards/polls/${pollId}/vote`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ employeeId: empCode, optionIndex }),
      });
      const json = await res.json();
      if (json?.success) {
        loadOverview();
      }
    } catch {
      // ignore
    }
  };

  const summary = data?.summary || { totalPoints: 0, rank: null, badgesCount: 0 };
  const eom = data?.employeeOfTheMonth;
  const badges: any[] = data?.badges || [];
  const kudos: any[] = data?.kudos || [];
  const leaderboard: any[] = data?.leaderboard || [];
  const polls: any[] = data?.polls || [];
  const history: any[] = data?.history || [];
  const employees: any[] = (data?.employees || []).filter((e: any) => e.employee_id !== empCode);

  return (
    <ScreenShell title="Rewards & Engagement" subtitle="Recognitions, badges & company polls" onBack={onBack}>
      <View style={styles.summaryRow}>
        <Card style={styles.summaryCard}>
          <Ionicons name="star" size={20} color={dk.warning ? '#FCD34D' : colors.warning} />
          <Text variant="titleLarge" style={[styles.summaryVal, dk.text]}>
            {summary.totalPoints}
          </Text>
          <Text variant="labelSmall" style={[styles.muted, dk.muted]}>
            Reward Points
          </Text>
        </Card>
        <Card style={styles.summaryCard}>
          <Ionicons name="trophy" size={20} color={dk.primary ? '#93C5FD' : colors.primary} />
          <Text variant="titleLarge" style={[styles.summaryVal, dk.text]}>
            {summary.rank ? `#${summary.rank}` : '—'}
          </Text>
          <Text variant="labelSmall" style={[styles.muted, dk.muted]}>
            My Rank
          </Text>
        </Card>
        <Card style={styles.summaryCard}>
          <Ionicons name="ribbon" size={20} color={dk.success ? '#6EE7B7' : colors.success} />
          <Text variant="titleLarge" style={[styles.summaryVal, dk.text]}>
            {summary.badgesCount}
          </Text>
          <Text variant="labelSmall" style={[styles.muted, dk.muted]}>
            Badges
          </Text>
        </Card>
      </View>

      <SegmentedButtons
        value={tab}
        onValueChange={setTab}
        buttons={[
          { value: 'overview', label: 'Overview' },
          { value: 'kudos', label: 'Kudos' },
          { value: 'leaderboard', label: 'Ranks' },
          { value: 'polls', label: 'Polls' },
        ]}
      />

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={dk.primary ? '#93C5FD' : colors.primary} />
        </View>
      ) : tab === 'overview' ? (
        <>
          {eom ? (
            <Card style={[styles.eomCard, dk.soft && { backgroundColor: '#1E293B', borderColor: '#334155' }]}>
              <View style={styles.row}>
                <Ionicons name="sparkles" size={20} color={dk.warning ? '#FCD34D' : colors.warning} />
                <Text variant="labelMedium" style={[styles.eomLabel, dk.warning]}>
                  TOP PERFORMER SPOTLIGHT
                </Text>
              </View>
              <Text variant="titleMedium" style={[styles.title, dk.text]}>
                {eom.employee_name}
              </Text>
              <Text variant="bodySmall" style={[styles.muted, dk.muted]}>
                {[eom.designation, eom.department].filter(Boolean).join(' • ') || eom.employee_id} · {eom.total_points} pts
              </Text>
            </Card>
          ) : null}

          <Text variant="titleSmall" style={[styles.sectionTitle, dk.text]}>
            My Badges ({badges.length})
          </Text>
          {badges.length === 0 ? (
            <Card style={styles.card}>
              <Text style={[styles.muted, dk.muted]}>No badges earned yet.</Text>
            </Card>
          ) : (
            badges.map((b) => (
              <Card key={b.id} style={styles.card}>
                <View style={styles.row}>
                  <Ionicons name={(b.badge_icon || 'ribbon-outline') as any} size={22} color={colors.primary} />
                  <View style={{ flex: 1 }}>
                    <Text variant="titleSmall" style={[styles.title, dk.text]}>
                      {b.badge_name}
                    </Text>
                    {b.description ? (
                      <Text variant="bodySmall" style={[styles.muted, dk.muted]}>
                        {b.description}
                      </Text>
                    ) : null}
                  </View>
                </View>
              </Card>
            ))
          )}

          <Text variant="titleSmall" style={[styles.sectionTitle, dk.text]}>
            Points History
          </Text>
          {history.length === 0 ? (
            <Card style={styles.card}>
              <Text style={[styles.muted, dk.muted]}>No points history yet.</Text>
            </Card>
          ) : (
            history.map((h) => (
              <Card key={h.id} style={styles.card}>
                <View style={styles.rowBetween}>
                  <View style={{ flex: 1 }}>
                    <Text variant="titleSmall" style={[styles.title, dk.text]}>
                      {h.reason}
                    </Text>
                    <Text variant="bodySmall" style={[styles.muted, dk.muted]}>
                      {h.category || 'Recognition'} · {String(h.created_at || '').slice(0, 10)}
                    </Text>
                  </View>
                  <Chip
                    compact
                    style={{ backgroundColor: dk.soft ? '#064E3B' : colors.successLight }}
                    textStyle={{ color: dk.success ? '#6EE7B7' : colors.success, fontWeight: '700' }}
                  >
                    +{h.points}
                  </Chip>
                </View>
              </Card>
            ))
          )}
        </>
      ) : tab === 'kudos' ? (
        <>
          <Button mode="contained" icon="heart-outline" onPress={() => setKudosModal(true)} style={styles.kudosBtn}>
            Give Kudos to a Teammate
          </Button>
          {kudos.length === 0 ? (
            <Card style={styles.card}>
              <Text style={[styles.muted, dk.muted]}>No peer appreciations yet. Be the first to send kudos!</Text>
            </Card>
          ) : (
            kudos.map((k) => (
              <Card key={k.id} style={styles.card}>
                <View style={styles.rowBetween}>
                  <Text variant="titleSmall" style={[styles.title, dk.text]}>
                    {k.from_name} → {k.to_name}
                  </Text>
                  <Chip compact style={[styles.chip, dk.soft]} textStyle={dk.primary}>
                    {k.badge_name}
                  </Chip>
                </View>
                <Text variant="bodySmall" style={[styles.body, dk.text]}>
                  {k.message}
                </Text>
                <Text variant="labelSmall" style={[styles.muted, dk.muted]}>
                  +{k.points} pts · {String(k.created_at || '').slice(0, 10)}
                </Text>
              </Card>
            ))
          )}
        </>
      ) : tab === 'leaderboard' ? (
        leaderboard.length === 0 ? (
          <Card style={styles.card}>
            <Text style={[styles.muted, dk.muted]}>No leaderboard data available yet.</Text>
          </Card>
        ) : (
          leaderboard.map((l, idx) => (
            <Card
              key={l.employee_id}
              style={l.employee_id === empCode
                ? [styles.card, styles.myRankCard, dk.soft && { borderColor: '#60A5FA' }]
                : styles.card}
            >
              <View style={styles.rowBetween}>
                <View style={styles.row}>
                  <Text variant="titleMedium" style={[styles.rankNum, dk.primary]}>
                    #{idx + 1}
                  </Text>
                  <View>
                    <Text variant="titleSmall" style={[styles.title, dk.text]}>
                      {l.employee_name}
                    </Text>
                    <Text variant="bodySmall" style={[styles.muted, dk.muted]}>
                      {l.department || l.employee_id}
                    </Text>
                  </View>
                </View>
                <Chip
                  compact
                  style={{ backgroundColor: dk.soft ? '#1E293B' : colors.primaryLight }}
                  textStyle={{ color: dk.primary ? '#93C5FD' : colors.primary, fontWeight: '700' }}
                >
                  {l.total_points} pts
                </Chip>
              </View>
            </Card>
          ))
        )
      ) : polls.length === 0 ? (
        <Card style={styles.card}>
          <Text style={[styles.muted, dk.muted]}>No active polls right now.</Text>
        </Card>
      ) : (
        polls.map((p) => (
          <Card key={p.id} style={styles.card}>
            <Text variant="titleSmall" style={[styles.title, dk.text]}>
              {p.question}
            </Text>
            <View style={{ gap: 8, marginTop: 8 }}>
              {(p.options || []).map((opt: string, idx: number) => {
                const count = p.counts?.[idx] || 0;
                const pct = p.totalVotes > 0 ? Math.round((count / p.totalVotes) * 100) : 0;
                const selected = p.myVoteIndex === idx;
                return (
                  <TouchableOpacity
                    key={idx}
                    style={[
                      styles.pollOpt,
                      dk.soft && { borderColor: '#334155' },
                      selected && styles.pollOptSelected,
                      selected && dk.soft && { backgroundColor: '#1E293B', borderColor: '#60A5FA' },
                    ]}
                    onPress={() => handleVote(p.id, idx)}
                    activeOpacity={0.75}
                  >
                    <Text style={[styles.pollText, selected && { color: dk.primary ? '#93C5FD' : colors.primary, fontWeight: '700' }]}>
                      {opt}
                    </Text>
                    <Text style={[styles.muted, dk.muted]}>
                      {count} ({pct}%)
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </Card>
        ))
      )}

      <Modal visible={kudosModal} transparent animationType="slide" onRequestClose={() => setKudosModal(false)}>
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalBox, dk.soft && { backgroundColor: '#0F172A' }]}>
            <Text variant="titleMedium" style={[styles.title, dk.text]}>
              Give Kudos
            </Text>
            <Text variant="labelSmall" style={[styles.muted, dk.muted]}>
              Select Teammate
            </Text>
            <ScrollView style={[styles.empList, dk.soft && { borderColor: '#334155' }]} nestedScrollEnabled>
              {employees.map((e) => (
                <TouchableOpacity
                  key={e.employee_id}
                  style={[
                    styles.empItem,
                    dk.soft && { borderBottomColor: '#334155' },
                    toEmployeeId === e.employee_id && styles.empItemActive,
                    toEmployeeId === e.employee_id && dk.soft && { backgroundColor: '#1E293B' },
                  ]}
                  onPress={() => setToEmployeeId(e.employee_id)}
                >
                  <Text style={[styles.body, dk.text]}>
                    {e.name} ({e.employee_id})
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            <TextInput
              label="Badge"
              mode="outlined"
              value={badgeName}
              onChangeText={setBadgeName}
              outlineStyle={{ borderColor: dk.soft ? '#334155' : undefined }}
              style={dk.input}
            />
            <TextInput
              label="Appreciation Message"
              mode="outlined"
              multiline
              numberOfLines={3}
              value={kudosMessage}
              onChangeText={setKudosMessage}
              outlineStyle={{ borderColor: dk.soft ? '#334155' : undefined }}
              style={dk.input}
            />
            <View style={styles.rowBetween}>
              <Button mode="outlined" onPress={() => setKudosModal(false)}>
                Cancel
              </Button>
              <Button mode="contained" loading={submitting} disabled={submitting || !toEmployeeId || !kudosMessage.trim()} onPress={handleSendKudos}>
                Send (+25 pts)
              </Button>
            </View>
          </View>
        </View>
      </Modal>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  center: { paddingVertical: 40, alignItems: 'center' },
  summaryRow: { flexDirection: 'row', gap: 10 },
  summaryCard: { flex: 1, padding: 12, borderRadius: radius.lg, alignItems: 'center', gap: 4 },
  summaryVal: { fontWeight: '800', color: colors.navy },
  eomCard: { padding: 16, borderRadius: radius.lg, backgroundColor: '#FFFBEB', borderColor: '#FDE68A', borderWidth: 1, gap: 4 },
  eomLabel: { color: '#B45309', fontWeight: '800', letterSpacing: 0.5 },
  sectionTitle: { fontWeight: '700', color: colors.navy, marginTop: 4 },
  card: { borderRadius: radius.lg, padding: 14, gap: 6 },
  myRankCard: { borderColor: colors.primary, borderWidth: 1.5 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  rankNum: { fontWeight: '800', color: colors.primary, width: 32 },
  title: { color: colors.text, fontWeight: '700' },
  body: { color: colors.text },
  chip: { backgroundColor: '#EFF6FF' },
  muted: { color: colors.textMuted },
  kudosBtn: { borderRadius: radius.md },
  pollOpt: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 12,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  pollOptSelected: { borderColor: colors.primary, backgroundColor: colors.primaryLight },
  pollText: { color: colors.text },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'center', padding: 20 },
  modalBox: { backgroundColor: '#fff', borderRadius: radius.lg, padding: 16, gap: 12 },
  empList: { maxHeight: 130, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md },
  empItem: { padding: 10, borderBottomWidth: 1, borderBottomColor: colors.border },
  empItemActive: { backgroundColor: colors.primaryLight },
});
