import React, { useEffect, useMemo, useState } from 'react';
import { Linking, Platform, StyleSheet, View } from 'react-native';
import { ActivityIndicator, Button, Chip, SegmentedButtons, Text } from 'react-native-paper';
import { Card, ScreenShell } from '../../components/AppUI';
import { colors } from '../../theme/tokens';
import { useDarkOverrides } from '../../theme/darkStyles';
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

export default function MeetingsScreen({ onBack }: { onBack?: () => void }) {
  const dk = useDarkOverrides();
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
      <SegmentedButtons
        value={tab}
        onValueChange={setTab}
        buttons={[
          { value: 'upcoming', label: 'Upcoming' },
          { value: 'past', label: 'Past' },
          { value: 'all', label: 'All' },
        ]}
        style={styles.tabs}
      />

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="small" color={dk.primary ? '#93C5FD' : colors.primary} />
          <Text variant="bodySmall" style={[styles.muted, dk.muted]}>
            Loading meetings...
          </Text>
        </View>
      ) : filtered.length === 0 ? (
        <Card style={styles.emptyCard}>
          <Text variant="titleSmall" style={[styles.title, dk.text]}>
            No meetings found
          </Text>
          <Text variant="bodySmall" style={[styles.muted, dk.muted]}>
            Meetings scheduled by HR/Managers will appear here.
          </Text>
        </Card>
      ) : (
        filtered.map((m) => (
          <Card key={m.id} style={styles.card}>
            <View style={styles.top}>
              <Chip compact mode="flat" style={[styles.chip, dk.soft]} textStyle={[styles.chipText, dk.primary]}>
                {m.location || m.meetingType}
              </Chip>
              {m.meetingLink && !isExpired(m) ? (
                <Button
                  mode="contained"
                  compact
                  onPress={() => handleJoin(m)}
                  style={styles.joinBtn}
                  labelStyle={styles.joinLabel}
                >
                  Join
                </Button>
              ) : m.meetingLink && isExpired(m) ? (
                <Chip compact mode="outlined" textStyle={[styles.statusText, dk.danger]}>
                  Link Expired
                </Chip>
              ) : (
                <Chip compact mode="outlined" textStyle={[styles.statusText, dk.muted]}>
                  {m.status}
                </Chip>
              )}
            </View>
            <Text variant="titleMedium" style={[styles.title, dk.text]}>
              {m.title}
            </Text>
            <Text variant="bodySmall" style={[styles.meta, dk.muted]}>
              {m.meetingDate} • {m.startTime}
              {m.endTime ? ` - ${m.endTime}` : ''} • Host: {m.organizerName}
            </Text>
            {m.agenda ? (
              <Text variant="bodySmall" style={[styles.agenda, dk.muted]} numberOfLines={2}>
                {m.agenda}
              </Text>
            ) : null}
          </Card>
        ))
      )}
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  tabs: { marginBottom: 4 },
  center: { paddingVertical: 32, alignItems: 'center', gap: 8 },
  emptyCard: { alignItems: 'center', paddingVertical: 24, gap: 4 },
  card: { gap: 8 },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  chip: { backgroundColor: colors.primaryLight },
  chipText: { fontSize: 11, fontWeight: '700', color: colors.primary },
  statusText: { fontSize: 11, fontWeight: '700' },
  joinBtn: { borderRadius: 10 },
  joinLabel: { fontSize: 12, fontWeight: '700', marginHorizontal: 10 },
  title: { fontWeight: '800', color: colors.text },
  meta: { color: colors.textSecondary, fontWeight: '600' },
  agenda: { color: colors.textMuted, marginTop: 2 },
  muted: { color: colors.textSecondary },
});
