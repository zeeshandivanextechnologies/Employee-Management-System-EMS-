import React, { useEffect, useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { ActivityIndicator, Button, Chip, Text, TextInput } from 'react-native-paper';
import { Card, ScreenShell } from '../../components/AppUI';
import { colors, radius } from '../../theme/tokens';
import { apiClient, getEmployeeCode } from '../../config/api';

export default function MyShiftScreen({ onBack }: { onBack?: () => void }) {
  const empCode = getEmployeeCode();
  const [shifts, setShifts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [reason, setReason] = useState('');
  const [sent, setSent] = useState(false);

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

  return (
    <ScreenShell title="My Shift & Schedule" subtitle="Assigned shift & change requests" onBack={onBack}>
      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : shifts.length === 0 ? (
        <Card style={styles.card}>
          <Text style={styles.muted}>No shift schedule assigned yet.</Text>
        </Card>
      ) : (
        shifts.map((s, idx) => (
          <Card key={s.id || idx} style={styles.card}>
            <View style={styles.row}>
              <Text variant="titleMedium" style={styles.title}>
                {s.shiftName || s.name || 'Shift'}
              </Text>
              <Chip compact style={styles.chip}>
                {s.shiftType || 'Regular'}
              </Chip>
            </View>
            <Text style={styles.muted}>
              Timing: {s.startTime || '09:30'} - {s.endTime || '18:30'}
            </Text>
          </Card>
        ))
      )}

      <Card style={styles.card}>
        <Text variant="titleSmall" style={styles.title}>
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
          style={styles.input}
        />
        {sent ? <Text style={styles.ok}>Shift change request submitted to HR.</Text> : null}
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
