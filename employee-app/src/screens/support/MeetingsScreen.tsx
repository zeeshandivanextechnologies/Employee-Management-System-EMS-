import React, { useEffect, useMemo, useState } from 'react';
import { Linking, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, Button, Chip, SegmentedButtons, Text } from 'react-native-paper';
import { Card, ScreenShell } from '../../components/AppUI';
import { colors } from '../../theme/tokens';
import { useAppTheme } from '../../context/ThemeContext';
import { apiClient } from '../../config/api';

interface Meeting {
  id: number;
  meetingCode: string;
  title: string;
  meetingType: string;
  meetingDate: string;
  startTime: string;
  endTime: string;
  meetingLink: string;
  location: string;
  organizerName: string;
  agenda: string;
  momNotes: string;
  status: string;
}

function getStatusTone(status?: string, isDark?: boolean) {
  const s = (status || '').toLowerCase();
  if (s === 'completed' || s === 'done') {
    return isDark
      ? { bg: '#052E2B', fg: '#6EE7B7', border: '#134E4A' }
      : { bg: '#ECFDF5', fg: '#059669', border: '#A7F3D0' };
  }
  if (s === 'cancelled' || s === 'canceled') {
    return isDark
      ? { bg: '#3A1212', fg: '#FCA5A5', border: '#7F1D1D' }
      : { bg: '#FEF2F2', fg: '#DC2626', border: '#FECACA' };
  }
  if (s.includes('progress')) {
    return isDark
      ? { bg: '#172554', fg: '#93C5FD', border: '#1D4ED8' }
      : { bg: '#EFF6FF', fg: colors.primary, border: '#BFDBFE' };
  }
  return isDark
    ? { bg: '#3A2505', fg: '#FCD34D', border: '#92400E' }
    : { bg: '#FFFBEB', fg: '#D97706', border: '#FDE68A' };
}

export default function MeetingsScreen({ onBack }: { onBack?: () => void }) {
  const { isDark } = useAppTheme();
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('upcoming');

  const loadMeetings = async () => {
    setLoading(true);
    try {
      const res = await apiClient.get('/meetings');
      const data = res.data;
      if (data?.success && Array.isArray(data.data)) {
        setMeetings(data.data);
      }
    } catch {
      // Keep empty list if offline
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMeetings();
  }, []);

  const filtered = useMemo(() => {
    return meetings.filter((m) => {
      if (tab === 'upcoming') return m.status === 'Scheduled' || m.status === 'In Progress';
      if (tab === 'past') return m.status === 'Completed' || m.status === 'Cancelled';
      return true;
    });
  }, [meetings, tab]);

  const isExpired = (m: Meeting) => {
    const st = String(m.status || '').toLowerCase();
    if (st === 'completed' || st === 'cancelled') return true;
    const dateStr = String(m.meetingDate || '').slice(0, 10);
    if (!dateStr) return false;
    const todayStr = new Date().toISOString().slice(0, 10);
    if (dateStr < todayStr) return true;
    if (dateStr === todayStr && m.endTime) {
      const end = new Date(`${dateStr}T${m.endTime}`);
      if (!isNaN(end.getTime()) && new Date() > end) return true;
    }
    return false;
  };

  const handleJoin = (m: Meeting) => {
    if (isExpired(m) || !m.meetingLink) return;
    Linking.openURL(m.meetingLink).catch(() => {});
  };

  return (
    <ScreenShell title="Meetings" subtitle="Scheduled calls, standups & MoM" onBack={onBack}>
      <Card style={{ ...styles.heroCard, ...(isDark ? { backgroundColor: '#0F172A', borderColor: '#1E293B' } : {}) }}>
        <View style={styles.heroTop}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.heroEyebrow, isDark && { color: '#93C5FD' }]}>MEETING ROOM</Text>
            <Text style={[styles.heroTitle, isDark && { color: '#F8FAFC' }]}>Your meetings</Text>
            <Text style={[styles.heroSub, isDark && { color: '#94A3B8' }]}>
              Calls, standups and minutes of meeting in one place.
            </Text>
          </View>
          <View style={[styles.heroIcon, isDark && { backgroundColor: '#172554' }]}>
            <Ionicons name="videocam-outline" size={24} color={isDark ? '#93C5FD' : colors.primary} />
          </View>
        </View>
        <View style={styles.heroBadgeRow}>
          <View style={[styles.heroBadge, isDark && { backgroundColor: '#172554', borderColor: '#1D4ED8' }]}>
            <Ionicons name="calendar-outline" size={13} color={isDark ? '#93C5FD' : colors.primary} />
            <Text style={[styles.heroBadgeText, isDark && { color: '#93C5FD' }]}>{meetings.length} Total</Text>
          </View>
        </View>
      </Card>

      <SegmentedButtons
        value={tab}
        onValueChange={setTab}
        density="small"
        buttons={[
          { value: 'upcoming', label: 'Upcoming' },
          { value: 'past', label: 'Past' },
          { value: 'all', label: 'All' },
        ]}
        style={styles.tabs}
      />

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.muted, isDark && { color: '#94A3B8' }]}>
            Loading meetings...
          </Text>
        </View>
      ) : filtered.length === 0 ? (
        <Card style={{ ...styles.emptyCard, ...(isDark ? { backgroundColor: '#0F172A', borderColor: '#1E293B' } : {}) }}>
          <View style={[styles.emptyIcon, isDark && { backgroundColor: '#1E293B' }]}>
            <Ionicons name="calendar-outline" size={28} color={isDark ? '#93C5FD' : colors.textMuted} />
          </View>
          <Text style={[styles.title, isDark && { color: '#F1F5F9' }]}>
            No meetings found
          </Text>
          <Text style={[styles.muted, isDark && { color: '#94A3B8' }]}>
            Meetings scheduled by HR/Managers will appear here.
          </Text>
        </Card>
      ) : (
        <>
          <View style={styles.listHeader}>
            <Text style={[styles.listTitle, isDark && { color: '#F1F5F9' }]}>Meetings</Text>
            <Text style={[styles.listCount, isDark && { color: '#94A3B8' }]}>{filtered.length} shown</Text>
          </View>

          {filtered.map((m) => {
            const tone = getStatusTone(m.status, isDark);
            return (
              <Card
                key={m.id}
                style={{ ...styles.card, ...(isDark ? { backgroundColor: '#0F172A', borderColor: '#1E293B' } : {}) }}
              >
                <View style={styles.top}>
                  <View style={[styles.typeChip, { backgroundColor: isDark ? '#172554' : colors.primaryLight, borderColor: isDark ? '#1D4ED8' : '#BFDBFE' }]}>
                    <Ionicons name="location-outline" size={12} color={isDark ? '#93C5FD' : colors.primary} />
                    <Text style={[styles.chipText, { color: isDark ? '#93C5FD' : colors.primary }]} numberOfLines={1}>
                      {m.location || m.meetingType}
                    </Text>
                  </View>
                  {m.meetingLink && !isExpired(m) ? (
                    <Button
                      mode="contained"
                      compact
                      onPress={() => handleJoin(m)}
                      style={styles.joinBtn}
                      contentStyle={styles.joinContent}
                      labelStyle={styles.joinLabel}
                      icon="videocam-outline"
                    >
                      Join
                    </Button>
                  ) : m.meetingLink && isExpired(m) ? (
                    <View style={[styles.statusChip, { backgroundColor: isDark ? '#3A1212' : '#FEF2F2', borderColor: isDark ? '#7F1D1D' : '#FECACA' }]}>
                      <Text style={[styles.statusText, { color: isDark ? '#FCA5A5' : '#DC2626' }]}>Link Expired</Text>
                    </View>
                  ) : (
                    <View style={[styles.statusChip, { backgroundColor: tone.bg, borderColor: tone.border }]}>
                      <Text style={[styles.statusText, { color: tone.fg }]} numberOfLines={1}>{m.status}</Text>
                    </View>
                  )}
                </View>

                <View style={styles.titleRow}>
                  <View style={[styles.titleIcon, isDark && { backgroundColor: '#172554' }]}>
                    <Ionicons name="calendar-outline" size={16} color={isDark ? '#93C5FD' : colors.primary} />
                  </View>
                  <Text style={[styles.title, isDark && { color: '#F1F5F9' }]}>{m.title}</Text>
                </View>

                <View style={styles.metaRow}>
                  <Ionicons name="time-outline" size={13} color={isDark ? '#94A3B8' : colors.textMuted} />
                  <Text style={[styles.meta, isDark && { color: '#94A3B8' }]}>
                    {m.meetingDate} • {m.startTime}
                    {m.endTime ? ` - ${m.endTime}` : ''} • Host: {m.organizerName}
                  </Text>
                </View>

                {m.agenda ? (
                  <View style={[styles.agendaBox, isDark && { backgroundColor: '#111C30', borderColor: '#24324A' }]}>
                    <Ionicons name="list-outline" size={13} color={isDark ? '#93C5FD' : colors.primary} />
                    <Text style={[styles.agenda, isDark && { color: '#CBD5E1' }]} numberOfLines={2}>
                      {m.agenda}
                    </Text>
                  </View>
                ) : null}
              </Card>
            );
          })}
        </>
      )}
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  heroCard: { padding: 18, borderRadius: 22, borderWidth: 1, borderColor: '#E2E8F0', marginBottom: 14, gap: 14 },
  heroTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 },
  heroEyebrow: { color: colors.primary, fontSize: 11, fontWeight: '800', letterSpacing: 0.8 },
  heroTitle: { color: colors.navy, fontSize: 22, fontWeight: '900', marginTop: 6, letterSpacing: -0.4 },
  heroSub: { color: colors.textSecondary, fontSize: 12, marginTop: 6, lineHeight: 18, fontWeight: '500' },
  heroIcon: { width: 46, height: 46, borderRadius: 15, backgroundColor: '#EFF6FF', alignItems: 'center', justifyContent: 'center' },
  heroBadgeRow: { flexDirection: 'row' },
  heroBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 999,
  },
  heroBadgeText: { color: colors.primary, fontSize: 11, fontWeight: '800' },

  tabs: { marginBottom: 14 },

  center: { paddingVertical: 48, alignItems: 'center', gap: 10 },
  emptyCard: {
    alignItems: 'center',
    paddingVertical: 32,
    paddingHorizontal: 20,
    gap: 8,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  emptyIcon: { width: 58, height: 58, borderRadius: 18, backgroundColor: '#EFF6FF', alignItems: 'center', justifyContent: 'center', marginBottom: 4 },

  listHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  listTitle: { color: colors.navy, fontSize: 16, fontWeight: '900' },
  listCount: { color: colors.textSecondary, fontSize: 12, fontWeight: '700' },

  card: { gap: 10, borderRadius: 18, padding: 14, borderWidth: 1, borderColor: '#E2E8F0' },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' },
  typeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.primaryLight,
    borderWidth: 1,
    borderColor: '#BFDBFE',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    maxWidth: '60%',
  },
  chipText: { fontSize: 11, fontWeight: '800' },
  statusChip: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999, borderWidth: 1, maxWidth: '45%' },
  statusText: { fontSize: 11, fontWeight: '800' },
  joinBtn: { borderRadius: 10 },
  joinContent: { minHeight: 34 },
  joinLabel: { fontSize: 12, fontWeight: '800', marginHorizontal: 8 },

  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  titleIcon: { width: 32, height: 32, borderRadius: 10, backgroundColor: '#EFF6FF', alignItems: 'center', justifyContent: 'center' },
  title: { fontWeight: '900', color: colors.text, fontSize: 15, lineHeight: 21, flex: 1 },
  metaRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 7 },
  meta: { color: colors.textSecondary, fontWeight: '600', fontSize: 12, flex: 1, lineHeight: 18 },
  agendaBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    padding: 10,
  },
  agenda: { color: colors.textMuted, fontSize: 12, lineHeight: 18, flex: 1 },

  muted: { color: colors.textSecondary, textAlign: 'center', fontSize: 13, lineHeight: 19 },
});
