import React, { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, Button, Text, TextInput } from 'react-native-paper';
import { Card, ScreenShell } from '../../components/AppUI';
import { colors, radius } from '../../theme/tokens';
import { useAppTheme } from '../../context/ThemeContext';
import { apiClient, getEmployeeCode } from '../../config/api';

export default function MyShiftScreen({ onBack }: { onBack?: () => void }) {
  const empCode = getEmployeeCode();
  const { isDark } = useAppTheme();
  const [shifts, setShifts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [reason, setReason] = useState('');
  const [sent, setSent] = useState(false);
  const [swapMate, setSwapMate] = useState('');
  const [swapDate, setSwapDate] = useState('');
  const [swapSent, setSwapSent] = useState(false);

  useEffect(() => {
    let active = true;
    apiClient
      .get('/shifts')
      .then((r) => {
        const json = r.data;
        if (!active) return;
        const list = Array.isArray(json?.data)
          ? json.data
          : Array.isArray(json?.shifts)
            ? json.shifts
            : [];
        setShifts(list);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleShiftRequest = async () => {
    if (!reason.trim()) return;
    const res = await apiClient.post('/support/tickets', {
      employeeCode: empCode,
      category: 'HR Query',
      subject: 'Shift Change Request',
      description: reason.trim(),
    });
    if (res.status >= 200 && res.status < 300) {
      setSent(true);
      setReason('');
    }
  };

  const handleShiftSwap = async () => {
    if (!swapMate.trim() || !swapDate.trim()) return;
    const res = await apiClient.post('/support/tickets', {
      employeeCode: empCode,
      category: 'Shift Swap',
      subject: `Shift Swap Request with ${swapMate.trim()} (${swapDate.trim()})`,
      description: `Employee ${empCode} requested shift swap with ${swapMate.trim()} on ${swapDate.trim()}`,
    });
    if (res.status >= 200 && res.status < 300) {
      setSwapSent(true);
      setSwapMate('');
      setSwapDate('');
    }
  };

  const activeShift = shifts[0] || {};
  const weeklyDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  const fmt = (t: string) => {
    const [hh, mm] = String(t).split(':');
    const h = Number(hh);
    if (Number.isNaN(h)) return t;
    const ampm = h >= 12 ? 'PM' : 'AM';
    const h12 = h % 12 || 12;
    return `${String(h12).padStart(2, '0')}:${(mm || '00').slice(0, 2)} ${ampm}`;
  };

  const timing = activeShift.startTime && activeShift.endTime
    ? `${fmt(activeShift.startTime)} - ${fmt(activeShift.endTime)}`
    : '—';

  return (
    <ScreenShell title="My Shift & Schedule" subtitle="Assigned shift & change requests" onBack={onBack}>
      <Card style={{ ...styles.heroCard, ...(isDark ? { backgroundColor: '#0F172A', borderColor: '#1E293B' } : {}) }}>
        <View style={styles.heroTop}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.heroEyebrow, isDark && { color: '#93C5FD' }]}>CURRENT SHIFT</Text>
            <Text style={[styles.heroTitle, isDark && { color: '#F8FAFC' }]}>
              {activeShift.shiftName || activeShift.name || 'No shift assigned'}
            </Text>
            <Text style={[styles.heroSub, isDark && { color: '#94A3B8' }]}>
              {activeShift.shiftName || activeShift.name ? 'Your assigned work schedule' : 'Shift details will appear once assigned'}
            </Text>
          </View>
          <View style={[styles.heroIcon, isDark && { backgroundColor: '#172554' }]}>
            <Ionicons name="time-outline" size={22} color={isDark ? '#93C5FD' : colors.primary} />
          </View>
        </View>

        <View style={styles.heroMetrics}>
          <View style={[styles.metric, isDark && { backgroundColor: '#111C30', borderColor: '#24324A' }]}>
            <Text style={[styles.metricLabel, isDark && { color: '#94A3B8' }]}>Timing</Text>
            <Text style={[styles.metricValue, isDark && { color: '#F8FAFC' }]} numberOfLines={1}>{timing}</Text>
          </View>
          <View style={[styles.metric, isDark && { backgroundColor: '#111C30', borderColor: '#24324A' }]}>
            <Text style={[styles.metricLabel, isDark && { color: '#94A3B8' }]}>Type</Text>
            <Text style={[styles.metricValue, isDark && { color: '#F8FAFC' }]} numberOfLines={1}>{activeShift.shiftType || 'Regular'}</Text>
          </View>
        </View>
      </Card>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.loadingText, isDark && { color: '#94A3B8' }]}>Loading shift schedule...</Text>
        </View>
      ) : shifts.length === 0 ? (
        <Card style={{ ...styles.emptyCard, ...(isDark ? { backgroundColor: '#0F172A', borderColor: '#1E293B' } : {}) }}>
          <View style={[styles.emptyIcon, isDark && { backgroundColor: '#1E293B' }]}>
            <Ionicons name="calendar-outline" size={28} color={isDark ? '#93C5FD' : colors.primary} />
          </View>
          <Text style={[styles.emptyTitle, isDark && { color: '#F1F5F9' }]}>No shift schedule assigned yet</Text>
          <Text style={[styles.emptySub, isDark && { color: '#94A3B8' }]}>Once HR assigns a shift, it will show up here.</Text>
        </Card>
      ) : (
        shifts.map((s, idx) => {
          const shiftTiming = s.startTime && s.endTime ? `${fmt(s.startTime)} - ${fmt(s.endTime)}` : '—';
          return (
            <Card key={s.id || idx} style={{ ...styles.shiftCard, ...(isDark ? { backgroundColor: '#0F172A', borderColor: '#1E293B' } : {}) }}>
              <View style={styles.shiftTop}>
                <View style={[styles.shiftIcon, isDark && { backgroundColor: '#172554' }]} >
                  <Ionicons name="briefcase-outline" size={18} color={isDark ? '#93C5FD' : colors.primary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.title, isDark && { color: '#F1F5F9' }]}>{s.shiftName || s.name || 'Shift'}</Text>
                  <Text style={[styles.muted, isDark && { color: '#94A3B8' }]}>Timing: {shiftTiming}</Text>
                </View>
                <View style={[styles.typeBadge, isDark && { backgroundColor: '#1E293B', borderColor: '#334155' }]}>
                  <Text style={[styles.typeBadgeText, isDark && { color: '#93C5FD' }]}>{s.shiftType || 'Regular'}</Text>
                </View>
              </View>
            </Card>
          );
        })
      )}

      <Card style={{ ...styles.card, ...(isDark ? { backgroundColor: '#0F172A', borderColor: '#1E293B' } : {}) }}>
        <View style={styles.sectionHead}>
          <View>
            <Text style={[styles.sectionTitle, isDark && { color: '#F1F5F9' }]}>Weekly Roster</Text>
            <Text style={[styles.sectionSub, isDark && { color: '#94A3B8' }]}>Your regular week pattern</Text>
          </View>
          <View style={[styles.sectionIcon, isDark && { backgroundColor: '#1E293B' }]}>
            <Ionicons name="calendar-outline" size={18} color={isDark ? '#93C5FD' : colors.primary} />
          </View>
        </View>
        <View style={styles.weekGrid}>
          {weeklyDays.map((d) => {
            const isOff = d === 'Sat' || d === 'Sun';
            return (
              <View
                key={d}
                style={[
                  styles.dayCard,
                  isDark && { backgroundColor: '#111C30', borderColor: '#24324A' },
                  isOff
                    ? (isDark ? { backgroundColor: '#1E293B', borderColor: '#334155' } : styles.dayOff)
                    : (isDark ? { backgroundColor: '#172554', borderColor: '#1D4ED8' } : styles.dayWork),
                ]}
              >
                <Text style={[styles.dayName, isDark && { color: isOff ? '#94A3B8' : '#BFDBFE' }, !isDark && { color: isOff ? colors.textMuted : colors.primary }]}>{d}</Text>
                <Text style={[styles.dayValue, isDark && { color: isOff ? '#64748B' : '#E2E8F0' }, !isDark && { color: isOff ? colors.textMuted : colors.navy }]}>
                  {isOff ? 'Off' : (activeShift.startTime ? fmt(activeShift.startTime) : '09:30 AM')}
                </Text>
              </View>
            );
          })}
        </View>
      </Card>

      <Card style={{ ...styles.card, ...(isDark ? { backgroundColor: '#0F172A', borderColor: '#1E293B' } : {}) }}>
        <View style={styles.sectionHead}>
          <View>
            <Text style={[styles.sectionTitle, isDark && { color: '#F1F5F9' }]}>Shift Swap Request</Text>
            <Text style={[styles.sectionSub, isDark && { color: '#94A3B8' }]}>Request a swap with a teammate</Text>
          </View>
          <View style={[styles.sectionIcon, { backgroundColor: isDark ? '#3A2505' : '#FFFBEB' }]}>
            <Ionicons name="swap-horizontal-outline" size={18} color={isDark ? '#FCD34D' : '#D97706'} />
          </View>
        </View>
        <TextInput
          mode="outlined"
          dense
          label="Teammate Name or ID"
          placeholder="e.g. EMP002"
          value={swapMate}
          onChangeText={setSwapMate}
          outlineColor={isDark ? '#334155' : '#CBD5E1'}
          activeOutlineColor={colors.primary}
          textColor={isDark ? '#F8FAFC' : colors.text}
          style={[styles.input, isDark && { backgroundColor: '#111C30' }]}
        />
        <TextInput
          mode="outlined"
          dense
          label="Swap Date (YYYY-MM-DD)"
          placeholder="YYYY-MM-DD"
          value={swapDate}
          onChangeText={setSwapDate}
          outlineColor={isDark ? '#334155' : '#CBD5E1'}
          activeOutlineColor={colors.primary}
          textColor={isDark ? '#F8FAFC' : colors.text}
          style={[styles.input, isDark && { backgroundColor: '#111C30' }]}
        />
        {swapSent ? (
          <View style={[styles.successBox, isDark && { backgroundColor: '#052E2B', borderColor: '#134E4A' }]}>
            <Ionicons name="checkmark-circle" size={16} color={isDark ? '#6EE7B7' : '#059669'} />
            <Text style={[styles.ok, isDark && { color: '#A7F3D0' }]}>Shift swap request submitted.</Text>
          </View>
        ) : null}
        <Button
          mode="outlined"
          onPress={handleShiftSwap}
          disabled={!swapMate.trim() || !swapDate.trim()}
          style={styles.actionBtn}
          contentStyle={styles.btnContent}
          icon="swap-horizontal"
          textColor={isDark ? '#93C5FD' : colors.primary}
        >
          Request Shift Swap
        </Button>
      </Card>

      <Card style={{ ...styles.card, ...(isDark ? { backgroundColor: '#0F172A', borderColor: '#1E293B' } : {}) }}>
        <View style={styles.sectionHead}>
          <View>
            <Text style={[styles.sectionTitle, isDark && { color: '#F1F5F9' }]}>Request Shift Change</Text>
            <Text style={[styles.sectionSub, isDark && { color: '#94A3B8' }]}>Send a shift change request to HR</Text>
          </View>
          <View style={[styles.sectionIcon, { backgroundColor: isDark ? '#172554' : '#EFF6FF' }]}>
            <Ionicons name="create-outline" size={18} color={isDark ? '#93C5FD' : colors.primary} />
          </View>
        </View>
        <TextInput
          mode="outlined"
          multiline
          numberOfLines={3}
          label="Reason for shift change"
          placeholder="Reason for shift change..."
          value={reason}
          onChangeText={setReason}
          outlineColor={isDark ? '#334155' : '#CBD5E1'}
          activeOutlineColor={colors.primary}
          textColor={isDark ? '#F8FAFC' : colors.text}
          style={[styles.input, styles.reasonInput, isDark && { backgroundColor: '#111C30' }]}
        />
        {sent ? (
          <View style={[styles.successBox, isDark && { backgroundColor: '#052E2B', borderColor: '#134E4A' }]}>
            <Ionicons name="checkmark-circle" size={16} color={isDark ? '#6EE7B7' : '#059669'} />
            <Text style={[styles.ok, isDark && { color: '#A7F3D0' }]}>Shift change request submitted to HR.</Text>
          </View>
        ) : null}
        <Button
          mode="contained"
          onPress={handleShiftRequest}
          disabled={!reason.trim()}
          style={styles.actionBtn}
          contentStyle={styles.btnContent}
          icon="send-outline"
        >
          Submit Request
        </Button>
      </Card>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  heroCard: { padding: 18, borderRadius: 22, gap: 16 },
  heroTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 },
  heroEyebrow: { color: colors.primary, fontSize: 11, fontWeight: '800', letterSpacing: 0.8 },
  heroTitle: { color: colors.navy, fontSize: 22, fontWeight: '900', marginTop: 6, letterSpacing: -0.4 },
  heroSub: { color: colors.textSecondary, fontSize: 12, marginTop: 4, fontWeight: '600' },
  heroIcon: { width: 46, height: 46, borderRadius: 15, backgroundColor: '#EFF6FF', alignItems: 'center', justifyContent: 'center' },
  heroMetrics: { flexDirection: 'row', gap: 10 },
  metric: { flex: 1, backgroundColor: '#F8FAFC', borderRadius: 16, padding: 12, borderWidth: 1, borderColor: '#E2E8F0', gap: 4 },
  metricLabel: { color: colors.textMuted, fontSize: 11, fontWeight: '700' },
  metricValue: { color: colors.navy, fontSize: 14, fontWeight: '800' },

  center: { paddingVertical: 32, alignItems: 'center', gap: 10 },
  loadingText: { color: colors.textSecondary, fontSize: 13, fontWeight: '600' },
  emptyCard: { alignItems: 'center', paddingVertical: 28, gap: 8, borderRadius: 20 },
  emptyIcon: { width: 58, height: 58, borderRadius: 18, backgroundColor: '#EFF6FF', alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  emptyTitle: { color: colors.navy, fontSize: 16, fontWeight: '800', textAlign: 'center' },
  emptySub: { color: colors.textSecondary, fontSize: 12, textAlign: 'center' },

  card: { marginBottom: 0, borderRadius: 22, padding: 18, gap: 12 },
  shiftCard: { borderRadius: 18, padding: 16 },
  shiftTop: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  shiftIcon: { width: 42, height: 42, borderRadius: 14, backgroundColor: '#EFF6FF', alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  title: { color: colors.text, fontWeight: '800', fontSize: 15 },
  muted: { color: colors.textMuted, marginTop: 3, fontSize: 12 },
  typeBadge: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999, backgroundColor: '#EFF6FF', borderWidth: 1, borderColor: '#DBEAFE' },
  typeBadgeText: { color: colors.primary, fontSize: 11, fontWeight: '800' },

  sectionHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 },
  sectionTitle: { color: colors.navy, fontSize: 16, fontWeight: '900' },
  sectionSub: { color: colors.textSecondary, fontSize: 12, marginTop: 3, fontWeight: '500' },
  sectionIcon: { width: 38, height: 38, borderRadius: 12, backgroundColor: '#EFF6FF', alignItems: 'center', justifyContent: 'center' },
  weekGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  dayCard: {
    width: '31%',
    paddingHorizontal: 10,
    paddingVertical: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#F8FAFC',
    gap: 4,
  },
  dayWork: { backgroundColor: '#EFF6FF', borderColor: '#BFDBFE' },
  dayOff: { backgroundColor: '#F8FAFC', borderColor: '#E2E8F0' },
  dayName: { fontSize: 12, fontWeight: '800' },
  dayValue: { fontSize: 10, fontWeight: '700' },

  input: { backgroundColor: '#FFFFFF' },
  reasonInput: { minHeight: 90 },
  successBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#ECFDF5',
    borderWidth: 1,
    borderColor: '#A7F3D0',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
  },
  ok: { color: '#059669', fontWeight: '700', fontSize: 12, flex: 1 },
  actionBtn: { borderRadius: 14, marginTop: 2 },
  btnContent: { height: 48 },
});
