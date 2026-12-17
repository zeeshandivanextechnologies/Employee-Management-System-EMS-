import React, { useEffect, useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { ActivityIndicator, Button, Chip, Text, TextInput } from 'react-native-paper';
import { Card, ScreenShell } from '../../components/AppUI';
import { colors, radius } from '../../theme/tokens';
import { useDarkOverrides } from '../../theme/darkStyles';
import { apiClient, getEmployeeCode } from '../../config/api';

export default function MyShiftScreen({ onBack }: { onBack?: () => void }) {
  const empCode = getEmployeeCode();
  const dk = useDarkOverrides();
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

  return (
    <ScreenShell title="My Shift & Schedule" subtitle="Assigned shift & change requests" onBack={onBack}>
      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : shifts.length === 0 ? (
        <Card style={styles.card}>
          <Text style={[styles.muted, dk.muted]}>No shift schedule assigned yet.</Text>
        </Card>
      ) : (
        shifts.map((s, idx) => (
          <Card key={s.id || idx} style={styles.card}>
            <View style={styles.row}>
              <Text variant="titleMedium" style={[styles.title, dk.text]}>
                {s.shiftName || s.name || 'Shift'}
              </Text>
              <Chip compact style={[styles.chip, dk.primary && { backgroundColor: '#1E293B' }]} textStyle={dk.primary}>
                {s.shiftType || 'Regular'}
              </Chip>
            </View>
            <Text style={[styles.muted, dk.muted]}>
              Timing: {(() => {
                const fmt = (t: string) => {
                  const [hh, mm] = String(t).split(':');
                  const h = Number(hh);
                  if (Number.isNaN(h)) return t;
                  const ampm = h >= 12 ? 'PM' : 'AM';
                  const h12 = h % 12 || 12;
                  return `${String(h12).padStart(2, '0')}:${(mm || '00').slice(0, 2)} ${ampm}`;
                };
                return s.startTime && s.endTime ? `${fmt(s.startTime)} - ${fmt(s.endTime)}` : '—';
              })()}
            </Text>
          </Card>
        ))
      )}

      <Card style={styles.card}>
        <Text variant="titleSmall" style={[styles.title, dk.text]}>
          Weekly Roster
        </Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
          {weeklyDays.map((d) => {
            const isOff = d === 'Sat' || d === 'Sun';
            return (
              <View
                key={d}
                style={{
                  paddingHorizontal: 10,
                  paddingVertical: 6,
                  borderRadius: 10,
                  backgroundColor: isOff ? (dk.soft ? '#1E293B' : '#F1F5F9') : (dk.soft ? '#1E293B' : colors.primaryLight),
                  alignItems: 'center',
                }}
              >
                <Text style={{ fontSize: 11, fontWeight: '700', color: isOff ? colors.textMuted : (dk.primary ? '#93C5FD' : colors.primary) }}>{d}</Text>
                <Text style={{ fontSize: 10, color: colors.textMuted }}>
                  {isOff ? 'Off' : activeShift.startTime || '09:30'}
                </Text>
              </View>
            );
          })}
        </View>
      </Card>

      <Card style={styles.card}>
        <Text variant="titleSmall" style={[styles.title, dk.text]}>
          Shift Swap Request
        </Text>
        <TextInput
          mode="outlined"
          dense
          placeholder="Teammate Name or ID (e.g. EMP002)"
          value={swapMate}
          onChangeText={setSwapMate}
          style={[styles.input, dk.input]}
        />
        <TextInput
          mode="outlined"
          dense
          placeholder="Swap Date (YYYY-MM-DD)"
          value={swapDate}
          onChangeText={setSwapDate}
          style={[styles.input, dk.input]}
        />
        {swapSent ? <Text style={[styles.ok, dk.success]}>Shift swap request submitted.</Text> : null}
        <Button mode="outlined" onPress={handleShiftSwap} disabled={!swapMate.trim() || !swapDate.trim()}>
          Request Shift Swap
        </Button>
      </Card>

      <Card style={styles.card}>
        <Text variant="titleSmall" style={[styles.title, dk.text]}>
          Request Shift Change
        </Text>
        <TextInput
          mode="outlined"
          dense
          multiline
          numberOfLines={2}
          placeholder="Reason for shift change..."
          value={reason}
          onChangeText={setReason}
          style={[styles.input, dk.input]}
        />
        {sent ? <Text style={[styles.ok, dk.success]}>Shift change request submitted to HR.</Text> : null}
        <Button mode="contained" onPress={handleShiftRequest} disabled={!reason.trim()}>
          Submit Request
        </Button>
      </Card>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  center: { paddingVertical: 40, alignItems: 'center' },
  card: { marginBottom: 12, borderRadius: radius.lg, padding: 16 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  title: { color: colors.text, fontWeight: '700' },
  chip: { backgroundColor: '#EFF6FF' },
  muted: { color: colors.textMuted },
  input: { marginVertical: 10, backgroundColor: '#FFFFFF' },
  ok: { color: '#059669', marginBottom: 8, fontWeight: '600' },
});
