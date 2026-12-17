import React, { useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { Button, Chip, HelperText, Text, TextInput } from 'react-native-paper';
import { Card, ScreenShell } from '../../components/AppUI';
import { colors, radius } from '../../theme/tokens';
import { useDarkOverrides } from '../../theme/darkStyles';
import { apiClient, getEmployeeCode } from '../../config/api';

const LEAVE_TYPES = [
  'Casual Leave',
  'Sick Leave',
  'Earned Leave',
  'Work From Home',
  'Compensatory Off',
];

export default function LeaveApplicationScreen({ onBack }: { onBack?: () => void }) {
  const empCode = getEmployeeCode();
  const dk = useDarkOverrides();
  const [type, setType] = useState(LEAVE_TYPES[0]);
  const [fromDate, setFromDate] = useState(new Date().toISOString().slice(0, 10));
  const [toDate, setToDate] = useState(new Date().toISOString().slice(0, 10));
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async () => {
    setError('');
    setSubmitted(false);
    if (!fromDate.trim() || !toDate.trim() || !reason.trim()) {
      setError('From Date, To Date, and Reason are required');
      return;
    }
    setLoading(true);
    try {
      const res = await apiClient.post('/leaves', {
        employeeId: empCode,
        employeeName: empCode,
        leaveType: type,
        fromDate: fromDate.trim(),
        toDate: toDate.trim(),
        reason: reason.trim(),
      });
      const data = res.data;
      if (res.status < 200 || res.status >= 300 || data?.success === false) {
        throw new Error(data?.message || 'Failed to submit leave request');
      }
      setSubmitted(true);
      setReason('');
    } catch (err: any) {
      setError(err.message || 'Unable to submit leave request');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenShell title="Apply Leave" subtitle="Submit a new leave request" onBack={onBack}>
      <Card style={styles.card}>
        <Text variant="titleSmall" style={[styles.label, dk.text]}>
          Leave Type
        </Text>
        <View style={styles.chipWrap}>
          {LEAVE_TYPES.map((t) => (
            <Chip
              key={t}
              selected={type === t}
              onPress={() => setType(t)}
              style={[
                styles.chip,
                dk.soft && { backgroundColor: '#1E293B' },
                type === t && styles.chipActive,
                type === t && dk.soft && { backgroundColor: '#1E293B', borderWidth: 1, borderColor: '#60A5FA' },
              ]}
              textStyle={[
                styles.chipText,
                dk.muted,
                type === t && styles.chipTextActive,
                type === t && dk.primary,
              ]}
            >
              {t}
            </Chip>
          ))}
        </View>

        <View style={styles.dateRow}>
          <TextInput
            mode="outlined"
            label="From Date (YYYY-MM-DD)"
            value={fromDate}
            onChangeText={setFromDate}
            outlineStyle={[styles.outline, dk.soft && { borderColor: '#334155' }]}
            style={[styles.input, dk.input, { flex: 1 }]}
          />
          <TextInput
            mode="outlined"
            label="To Date (YYYY-MM-DD)"
            value={toDate}
            onChangeText={setToDate}
            outlineStyle={[styles.outline, dk.soft && { borderColor: '#334155' }]}
            style={[styles.input, dk.input, { flex: 1 }]}
          />
        </View>

        <TextInput
          mode="outlined"
          label="Reason"
          value={reason}
          onChangeText={setReason}
          multiline
          numberOfLines={3}
          placeholder="Brief reason for leave..."
          outlineStyle={[styles.outline, dk.soft && { borderColor: '#334155' }]}
          style={[styles.input, dk.input]}
        />

        {error ? (
          <HelperText type="error" visible={Boolean(error)} style={{ paddingHorizontal: 0 }}>
            {error}
          </HelperText>
        ) : null}

        {submitted ? (
          <View style={[styles.successBox, dk.soft && { backgroundColor: '#052E2B' }]}>
            <Text style={[styles.successText, dk.success]}>✓ Leave request submitted for approval</Text>
          </View>
        ) : null}

        <Button
          mode="contained"
          loading={loading}
          disabled={loading}
          onPress={handleSubmit}
          style={styles.btn}
          contentStyle={styles.btnContent}
        >
          {loading ? 'Submitting...' : 'Submit Leave Request'}
        </Button>
      </Card>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  card: { gap: 14 },
  label: { fontWeight: '800', color: colors.navy },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { backgroundColor: colors.surfaceAlt },
  chipActive: { backgroundColor: colors.primaryLight },
  chipText: { fontSize: 12, color: colors.textSecondary },
  chipTextActive: { color: colors.primary, fontWeight: '700' },
  dateRow: { flexDirection: 'row', gap: 10 },
  input: { backgroundColor: colors.surface },
  outline: { borderRadius: radius.md },
  successBox: { backgroundColor: colors.successLight, padding: 12, borderRadius: radius.md },
  successText: { color: colors.success, fontWeight: '800', fontSize: 13 },
  btn: { borderRadius: radius.md, marginTop: 4 },
  btnContent: { height: 48 },
});
