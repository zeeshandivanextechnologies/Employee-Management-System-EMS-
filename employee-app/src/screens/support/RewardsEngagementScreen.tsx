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
      <View style={[styles.heroPanel, dk.soft && { backgroundColor: '#0F172A', borderColor: '#1E293B' }]}>
        <View style={styles.heroHead}>
          <View style={[styles.heroIcon, dk.soft && { backgroundColor: '#1E3A8A' }]}>
            <Ionicons name="gift-outline" size={21} color={dk.primary ? '#93C5FD' : colors.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.heroEyebrow, dk.primary]}>RECOGNITION SNAPSHOT</Text>
            <Text style={[styles.heroTitle, dk.text]}>Your rewards at a glance</Text>
          </View>
        </View>
        <View style={styles.summaryRow}>
          <View style={[styles.summaryCard, dk.soft && { backgroundColor: '#111C30', borderColor: '#24324A' }]}>
            <View style={[styles.summaryIcon, { backgroundColor: dk.soft ? '#3A2505' : colors.warningLight }]}>
              <Ionicons name="star" size={17} color={dk.warning ? '#FCD34D' : colors.warning} />
            </View>
            <Text variant="titleLarge" style={[styles.summaryVal, dk.text]}>
              {summary.totalPoints}
            </Text>
            <Text variant="labelSmall" style={[styles.muted, dk.muted]}>
              Reward Points
            </Text>
          </View>
          <View style={[styles.summaryCard, dk.soft && { backgroundColor: '#111C30', borderColor: '#24324A' }]}>
            <View style={[styles.summaryIcon, { backgroundColor: dk.soft ? '#172554' : colors.primaryLight }]}>
              <Ionicons name="trophy" size={17} color={dk.primary ? '#93C5FD' : colors.primary} />
            </View>
            <Text variant="titleLarge" style={[styles.summaryVal, dk.text]}>
              {summary.rank ? `#${summary.rank}` : '—'}
            </Text>
            <Text variant="labelSmall" style={[styles.muted, dk.muted]}>
              My Rank
            </Text>
          </View>
          <View style={[styles.summaryCard, dk.soft && { backgroundColor: '#111C30', borderColor: '#24324A' }]}>
            <View style={[styles.summaryIcon, { backgroundColor: dk.soft ? '#052E2B' : colors.successLight }]}>
              <Ionicons name="ribbon" size={17} color={dk.success ? '#6EE7B7' : colors.success} />
            </View>
            <Text variant="titleLarge" style={[styles.summaryVal, dk.text]}>
              {summary.badgesCount}
            </Text>
            <Text variant="labelSmall" style={[styles.muted, dk.muted]}>
              Badges
            </Text>
          </View>
        </View>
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
            <Card style={{ ...styles.eomCard, ...(dk.soft ? { backgroundColor: '#1E293B', borderColor: '#334155' } : {}) }}>
              <View style={styles.eomGlow} pointerEvents="none" />
              <View style={styles.row}>
                <View style={[styles.eomIcon, dk.soft && { backgroundColor: '#3A2505' }]}>
                  <Ionicons name="sparkles" size={19} color={dk.warning ? '#FCD34D' : colors.warning} />
                </View>
                <Text variant="labelMedium" style={[styles.eomLabel, dk.warning]}>
                  TOP PERFORMER SPOTLIGHT
                </Text>
              </View>
              <Text variant="titleMedium" style={[styles.eomName, dk.text]}>
                {eom.employee_name}
              </Text>
              <Text variant="bodySmall" style={[styles.muted, dk.muted]}>
                {[eom.designation, eom.department].filter(Boolean).join(' • ') || eom.employee_id} · {eom.total_points} pts
              </Text>
              <View style={styles.eomFoot}>
                <Ionicons name="trophy" size={13} color={dk.warning ? '#FCD34D' : colors.warning} />
                <Text style={[styles.eomFootText, dk.warning]}>EMPLOYEE OF THE MONTH</Text>
              </View>
            </Card>
          ) : null}

          <View style={styles.sectionHead}>
            <View style={[styles.sectionIcon, dk.soft && { backgroundColor: '#1E3A8A' }]}>
              <Ionicons name="ribbon-outline" size={16} color={dk.primary ? '#93C5FD' : colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text variant="titleSmall" style={[styles.sectionTitle, dk.text]}>
                My Badges ({badges.length})
              </Text>
              <Text variant="bodySmall" style={[styles.muted, dk.muted]}>
                Milestones you have unlocked
              </Text>
            </View>
          </View>
          {badges.length === 0 ? (
            <Card style={styles.card}>
              <View style={styles.emptyRow}>
                <Ionicons name="ribbon-outline" size={20} color={dk.primary ? '#93C5FD' : colors.textMuted} />
                <Text style={[styles.muted, dk.muted]}>No badges earned yet.</Text>
              </View>
            </Card>
          ) : (
            badges.map((b) => (
              <Card key={b.id} style={styles.card}>
                <View style={styles.row}>
                  <View style={[styles.itemIcon, dk.soft && { backgroundColor: '#172554' }]}>
                    <Ionicons name={(b.badge_icon || 'ribbon-outline') as any} size={19} color={dk.primary ? '#93C5FD' : colors.primary} />
                  </View>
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

          <View style={styles.sectionHead}>
            <View style={[styles.sectionIcon, dk.soft && { backgroundColor: '#1E3A8A' }]}>
              <Ionicons name="time-outline" size={16} color={dk.primary ? '#93C5FD' : colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text variant="titleSmall" style={[styles.sectionTitle, dk.text]}>
                Points History
              </Text>
              <Text variant="bodySmall" style={[styles.muted, dk.muted]}>
                Every point you have earned
              </Text>
            </View>
          </View>
          {history.length === 0 ? (
            <Card style={styles.card}>
              <View style={styles.emptyRow}>
                <Ionicons name="time-outline" size={20} color={dk.primary ? '#93C5FD' : colors.textMuted} />
                <Text style={[styles.muted, dk.muted]}>No points history yet.</Text>
              </View>
            </Card>
          ) : (
            history.map((h) => (
              <Card key={h.id} style={styles.card}>
                <View style={styles.rowBetween}>
                  <View style={[styles.itemIcon, dk.soft && { backgroundColor: '#052E2B' }]}>
                    <Ionicons name="add-circle-outline" size={18} color={dk.success ? '#6EE7B7' : colors.success} />
                  </View>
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
                    style={{ backgroundColor: dk.soft ? '#064E3B' : colors.successLight, borderRadius: 999 }}
                    textStyle={{ color: dk.success ? '#6EE7B7' : colors.success, fontWeight: '800' }}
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
          <View style={[styles.kudosAction, dk.soft && { backgroundColor: '#0F172A', borderColor: '#334155' }]}>
            <View style={[styles.kudosActionIcon, dk.soft && { backgroundColor: '#3A1215' }]}>
              <Ionicons name="heart-outline" size={20} color={dk.danger ? '#FCA5A5' : colors.danger} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.kudosActionTitle, dk.text]}>Spread some appreciation</Text>
              <Text style={[styles.muted, dk.muted]}>Recognize a teammate with 25 reward points</Text>
            </View>
            <Button mode="contained" icon="heart-outline" onPress={() => setKudosModal(true)} style={styles.kudosBtn}>
              Give Kudos
            </Button>
          </View>
          {kudos.length === 0 ? (
            <Card style={styles.card}>
              <View style={styles.emptyRow}>
                <Ionicons name="heart-outline" size={20} color={dk.primary ? '#93C5FD' : colors.textMuted} />
                <Text style={[styles.muted, dk.muted]}>No peer appreciations yet. Be the first to send kudos!</Text>
              </View>
            </Card>
          ) : (
            kudos.map((k) => (
              <Card key={k.id} style={styles.card}>
                <View style={styles.rowBetween}>
                  <View style={styles.row}>
                    <View style={[styles.avatar, dk.soft && { backgroundColor: '#1E3A8A' }]}>
                      <Text style={[styles.avatarText, dk.primary]}>{String(k.from_name || '?').charAt(0).toUpperCase()}</Text>
                    </View>
                    <Text variant="titleSmall" style={[styles.title, dk.text]}>
                      {k.from_name} → {k.to_name}
                    </Text>
                  </View>
                  <Chip compact style={{ ...styles.chip, ...(dk.soft ? { backgroundColor: '#1E293B' } : {}) }} textStyle={[styles.chipText, dk.primary]}>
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
        <>
          <View style={styles.sectionHead}>
            <View style={[styles.sectionIcon, dk.soft && { backgroundColor: '#1E3A8A' }]}>
              <Ionicons name="podium-outline" size={16} color={dk.primary ? '#93C5FD' : colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text variant="titleSmall" style={[styles.sectionTitle, dk.text]}>
                Leaderboard
              </Text>
              <Text variant="bodySmall" style={[styles.muted, dk.muted]}>
                Top performers across the company
              </Text>
            </View>
          </View>
          {leaderboard.length === 0 ? (
            <Card style={styles.card}>
              <View style={styles.emptyRow}>
                <Ionicons name="podium-outline" size={20} color={dk.primary ? '#93C5FD' : colors.textMuted} />
                <Text style={[styles.muted, dk.muted]}>No leaderboard data available yet.</Text>
              </View>
            </Card>
          ) : (
            leaderboard.map((l, idx) => (
              <Card
                key={l.employee_id}
                style={l.employee_id === empCode
                  ? { ...styles.card, ...styles.myRankCard, ...(dk.soft ? { borderColor: '#60A5FA' } : {}) }
                  : styles.card}
              >
                <View style={styles.rowBetween}>
                  <View style={styles.row}>
                    <View style={[
                      styles.medal,
                      idx === 0 && styles.medalGold,
                      idx === 1 && styles.medalSilver,
                      idx === 2 && styles.medalBronze,
                      !(idx <= 2) && (dk.soft ? styles.medalPlainDark : styles.medalPlain),
                    ]}>
                      <Text style={[styles.medalText, idx <= 2 && styles.medalTextTop]}>#{idx + 1}</Text>
                    </View>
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
                    style={{ backgroundColor: dk.soft ? '#1E293B' : colors.primaryLight, borderRadius: 999 }}
                    textStyle={{ color: dk.primary ? '#93C5FD' : colors.primary, fontWeight: '800' }}
                  >
                    {l.total_points} pts
                  </Chip>
                </View>
              </Card>
            ))
          )}
        </>
      ) : (
        <>
          <View style={styles.sectionHead}>
            <View style={[styles.sectionIcon, dk.soft && { backgroundColor: '#1E3A8A' }]}>
              <Ionicons name="bar-chart-outline" size={16} color={dk.primary ? '#93C5FD' : colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text variant="titleSmall" style={[styles.sectionTitle, dk.text]}>
                Company Polls
              </Text>
              <Text variant="bodySmall" style={[styles.muted, dk.muted]}>
                Vote and see live results
              </Text>
            </View>
          </View>
          {polls.length === 0 ? (
            <Card style={styles.card}>
              <View style={styles.emptyRow}>
                <Ionicons name="bar-chart-outline" size={20} color={dk.primary ? '#93C5FD' : colors.textMuted} />
                <Text style={[styles.muted, dk.muted]}>No active polls right now.</Text>
              </View>
            </Card>
          ) : (
            polls.map((p) => (
              <Card key={p.id} style={styles.card}>
                <Text variant="titleSmall" style={[styles.title, dk.text]}>
                  {p.question}
                </Text>
                <View style={{ gap: 10, marginTop: 10 }}>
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
                        <View style={styles.rowBetween}>
                          <Text style={[styles.pollText, dk.text, selected && { color: dk.primary ? '#93C5FD' : colors.primary, fontWeight: '800' }]}>
                            {opt}
                          </Text>
                          <Text style={[styles.muted, dk.muted]}>
                            {count} ({pct}%)
                          </Text>
                        </View>
                        <View style={[styles.pollTrack, dk.soft ? { backgroundColor: '#1E293B' } : {}]}>
                          <View style={[styles.pollFill, selected && styles.pollFillSelected, { width: `${pct}%` }]} />
                        </View>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </Card>
            ))
          )}
        </>
      )}

      <Modal visible={kudosModal} transparent animationType="slide" onRequestClose={() => setKudosModal(false)}>
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalBox, dk.soft && { backgroundColor: '#0F172A' }]}>
            <View style={styles.modalHead}>
              <View style={[styles.modalIcon, dk.soft && { backgroundColor: '#3A1215' }]}>
                <Ionicons name="heart-outline" size={19} color={dk.danger ? '#FCA5A5' : colors.danger} />
              </View>
              <View style={{ flex: 1 }}>
                <Text variant="titleMedium" style={[styles.title, dk.text]}>
                  Give Kudos
                </Text>
                <Text variant="labelSmall" style={[styles.muted, dk.muted]}>
                  A little recognition goes a long way
                </Text>
              </View>
              <Button compact mode="text" onPress={() => setKudosModal(false)}>Close</Button>
            </View>

            <Text style={[styles.modalLabel, dk.primary]}>SELECT TEAMMATE</Text>
            <ScrollView style={[styles.empList, dk.soft && { borderColor: '#334155' }]} nestedScrollEnabled>
              {employees.map((e) => {
                const active = toEmployeeId === e.employee_id;
                return (
                  <TouchableOpacity
                    key={e.employee_id}
                    style={[
                      styles.empItem,
                      dk.soft && { borderBottomColor: '#334155' },
                      active && styles.empItemActive,
                      active && dk.soft && { backgroundColor: '#1E293B' },
                    ]}
                    onPress={() => setToEmployeeId(e.employee_id)}
                  >
                    <View style={[styles.empAvatar, dk.soft && { backgroundColor: '#1E3A8A' }]}>
                      <Text style={[styles.empAvatarText, dk.primary]}>{String(e.name || '?').charAt(0).toUpperCase()}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.body, dk.text]}>
                        {e.name} ({e.employee_id})
                      </Text>
                    </View>
                    {active ? <Ionicons name="checkmark-circle" size={18} color={dk.primary ? '#93C5FD' : colors.primary} /> : null}
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
            <TextInput
              label="Badge"
              mode="outlined"
              value={badgeName}
              onChangeText={setBadgeName}
              left={<Ionicons name="ribbon-outline" size={18} color={dk.primary ? '#93C5FD' : colors.primary} />}
              outlineStyle={{ borderRadius: 14, borderColor: dk.soft ? '#334155' : undefined }}
              style={dk.input}
            />
            <TextInput
              label="Appreciation Message"
              mode="outlined"
              multiline
              numberOfLines={3}
              value={kudosMessage}
              onChangeText={setKudosMessage}
              left={<Ionicons name="chatbox-outline" size={18} color={dk.primary ? '#93C5FD' : colors.primary} />}
              outlineStyle={{ borderRadius: 14, borderColor: dk.soft ? '#334155' : undefined }}
              style={dk.input}
            />
            <View style={styles.modalActions}>
              <Button mode="outlined" onPress={() => setKudosModal(false)} style={styles.modalCancel}>
                Cancel
              </Button>
              <Button mode="contained" loading={submitting} disabled={submitting || !toEmployeeId || !kudosMessage.trim()} onPress={handleSendKudos} icon="heart-outline" style={styles.modalSend}>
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

  heroPanel: {
    backgroundColor: '#FFFFFF',
    borderColor: '#E2E8F0',
    borderWidth: 1,
    borderRadius: radius.xl,
    padding: 16,
    gap: 14,
    marginBottom: 12,
  },
  heroHead: { flexDirection: 'row', alignItems: 'center', gap: 11 },
  heroIcon: {
    width: 40,
    height: 40,
    borderRadius: 13,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroEyebrow: { color: colors.primary, fontSize: 10, fontWeight: '800', letterSpacing: 1 },
  heroTitle: { color: colors.navy, fontSize: 16, fontWeight: '900', marginTop: 3, letterSpacing: -0.2 },

  summaryRow: { flexDirection: 'row', gap: 9 },
  summaryCard: {
    flex: 1,
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 6,
  },
  summaryIcon: { width: 32, height: 32, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  summaryVal: { fontWeight: '900', color: colors.navy },

  eomCard: {
    padding: 16,
    borderRadius: 20,
    backgroundColor: colors.warningLight,
    borderColor: '#FDE68A',
    borderWidth: 1,
    gap: 5,
    overflow: 'hidden',
  },
  eomGlow: { position: 'absolute', top: -40, right: -20, width: 130, height: 130, borderRadius: 65, backgroundColor: 'rgba(245,158,11,0.12)' },
  eomIcon: { width: 34, height: 34, borderRadius: 10, backgroundColor: '#FEF3C7', alignItems: 'center', justifyContent: 'center' },
  eomLabel: { color: '#B45309', fontWeight: '800', letterSpacing: 0.5 },
  eomName: { color: colors.text, fontWeight: '800', marginTop: 2 },
  eomFoot: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 6 },
  eomFootText: { color: '#B45309', fontSize: 10, fontWeight: '800', letterSpacing: 0.5 },

  sectionHead: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 4 },
  sectionIcon: { width: 34, height: 34, borderRadius: 11, backgroundColor: colors.primaryLight, alignItems: 'center', justifyContent: 'center' },
  sectionTitle: { fontWeight: '800', color: colors.navy },

  card: { borderRadius: radius.lg, padding: 14, gap: 6 },
  itemIcon: { width: 34, height: 34, borderRadius: 11, backgroundColor: colors.primaryLight, alignItems: 'center', justifyContent: 'center' },
  emptyRow: { flexDirection: 'row', alignItems: 'center', gap: 9, paddingVertical: 6 },

  myRankCard: { borderColor: colors.primary, borderWidth: 1.5 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  rankNum: { fontWeight: '800', color: colors.primary, width: 32 },
  medal: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  medalGold: { backgroundColor: '#FEF3C7', borderWidth: 1, borderColor: '#FCD34D' },
  medalSilver: { backgroundColor: '#F1F5F9', borderWidth: 1, borderColor: '#CBD5E1' },
  medalBronze: { backgroundColor: '#FFF7ED', borderWidth: 1, borderColor: '#FCD9B6' },
  medalPlain: { backgroundColor: colors.primaryLight },
  medalPlainDark: { backgroundColor: '#1E293B' },
  medalText: { color: colors.primary, fontSize: 12, fontWeight: '900' },
  medalTextTop: { color: colors.navy },
  title: { color: colors.text, fontWeight: '700' },
  body: { color: colors.text },
  chip: { backgroundColor: '#EFF6FF', borderRadius: 999 },
  chipText: { color: colors.primary, fontSize: 11, fontWeight: '700' },

  kudosAction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#FFF1F2',
    borderWidth: 1,
    borderColor: '#FECDD3',
    borderRadius: 18,
    padding: 12,
    marginBottom: 4,
  },
  kudosActionIcon: { width: 38, height: 38, borderRadius: 12, backgroundColor: '#FFE4E6', alignItems: 'center', justifyContent: 'center' },
  kudosActionTitle: { color: colors.navy, fontSize: 13, fontWeight: '800' },
  kudosBtn: { borderRadius: 12 },
  avatar: { width: 34, height: 34, borderRadius: 11, backgroundColor: colors.primaryLight, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: colors.primary, fontSize: 13, fontWeight: '900' },

  pollOpt: { borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, padding: 12, gap: 8 },
  pollOptSelected: { borderColor: colors.primary, backgroundColor: colors.primaryLight },
  pollText: { color: colors.text, flexShrink: 1 },
  pollTrack: { height: 6, borderRadius: 3, backgroundColor: '#E2E8F0', overflow: 'hidden' },
  pollFill: { height: 6, borderRadius: 3, backgroundColor: '#CBD5E1' },
  pollFillSelected: { backgroundColor: colors.primary },

  modalBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'center', padding: 20 },
  modalBox: { backgroundColor: '#fff', borderRadius: 22, padding: 18, gap: 12 },
  modalHead: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  modalIcon: { width: 38, height: 38, borderRadius: 12, backgroundColor: '#FFE4E6', alignItems: 'center', justifyContent: 'center' },
  modalLabel: { color: colors.primary, fontSize: 10, fontWeight: '800', letterSpacing: 1 },
  empList: { maxHeight: 130, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md },
  empItem: { flexDirection: 'row', alignItems: 'center', gap: 9, padding: 10, borderBottomWidth: 1, borderBottomColor: colors.border },
  empItemActive: { backgroundColor: colors.primaryLight },
  empAvatar: { width: 28, height: 28, borderRadius: 9, backgroundColor: colors.primaryLight, alignItems: 'center', justifyContent: 'center' },
  empAvatarText: { color: colors.primary, fontSize: 12, fontWeight: '900' },
  modalActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 8 },
  modalCancel: { borderRadius: 12 },
  modalSend: { borderRadius: 12 },
  muted: { color: colors.textMuted },
});
