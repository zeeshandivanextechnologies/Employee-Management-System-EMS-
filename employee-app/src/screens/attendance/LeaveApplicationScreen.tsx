import React, { useMemo, useState } from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Button, Text, TextInput } from 'react-native-paper';
import { Card, ScreenShell } from '../../components/AppUI';
import { colors, radius } from '../../theme/tokens';
import { useAppTheme } from '../../context/ThemeContext';
import { apiClient, getEmployeeCode } from '../../config/api';

const LEAVE_TYPES = [
  'Casual Leave',
  'Sick Leave',
  'Earned Leave',
  'Work From Home',
  'Compensatory Off',
];

const leaveMeta: Record<string, { icon: keyof typeof Ionicons.glyphMap; color: string; bg: string; darkBg: string }> = {
  'Casual Leave': { icon: 'sunny-outline', color: '#D97706', bg: '#FFFBEB', darkBg: '#3A2505' },
  'Sick Leave': { icon: 'medkit-outline', color: '#DC2626', bg: '#FEF2F2', darkBg: '#3A1212' },
  'Earned Leave': { icon: 'briefcase-outline', color: '#2563EB', bg: '#EFF6FF', darkBg: '#172554' },
  'Work From Home': { icon: 'home-outline', color: '#059669', bg: '#ECFDF5', darkBg: '#052E2B' },
  'Compensatory Off': { icon: 'swap-horizontal-outline', color: '#7C3AED', bg: '#F5F3FF', darkBg: '#2E1065' },
};

export default function LeaveApplicationScreen({ onBack }: { onBack?: () => void }) {
  const empCode = getEmployeeCode();
  const { isDark } = useAppTheme();
  const [type, setType] = useState(LEAVE_TYPES[0]);
  const [fromDate, setFromDate] = useState(new Date().toISOString().slice(0, 10));
  const [toDate, setToDate] = useState(new Date().toISOString().slice(0, 10));
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const dayCount = useMemo(() => {
    const a = new Date(fromDate);
    const b = new Date(toDate);
    if (Number.isNaN(a.getTime()) || Number.isNaN(b.getTime())) return null;
    const start = new Date(a.getFullYear(), a.getMonth(), a.getDate()).getTime();
    const end = new Date(b.getFullYear(), b.getMonth(), b.getDate()).getTime();
    const diff = Math.round((end - start) / 86400000) + 1;
    return diff > 0 ? diff : null;
  }, [fromDate, toDate]);

  const selectedMeta = leaveMeta[type] || leaveMeta['Casual Leave'];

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
      <Card style={{ ...styles.heroCard, ...(isDark ? { backgroundColor: '#0F172A', borderColor: '#1E293B' } : {}) }}>
        <View style={styles.heroTop}>
          <View style={[styles.heroIcon, { backgroundColor: isDark ? selectedMeta.darkBg : selectedMeta.bg }]}>
            <Ionicons name={selectedMeta.icon} size={22} color={isDark ? '#E2E8F0' : selectedMeta.color} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.heroEyebrow, isDark && { color: '#93C5FD' }]}>NEW LEAVE REQUEST</Text>
            <Text style={[styles.heroTitle, isDark && { color: '#F8FAFC' }]}>{type}</Text>
            <Text style={[styles.heroSub, isDark && { color: '#94A3B8' }]}>
              {fromDate || 'From'} to {toDate || 'To'}
              {dayCount ? ` • ${dayCount} day${dayCount === 1 ? '' : 's'}` : ''}
            </Text>
          </View>
        </View>
        <View style={[styles.heroHint, isDark && { backgroundColor: '#111C30', borderColor: '#24324A' }]}>
          <Ionicons name="information-circle-outline" size={16} color={isDark ? '#93C5FD' : colors.primary} />
          <Text style={[styles.heroHintText, isDark && { color: '#CBD5E1' }]}>
            Your request will be sent for approval after submission.
          </Text>
        </View>
      </Card>

      <Card style={{ ...styles.card, ...(isDark ? { backgroundColor: '#0F172A', borderColor: '#1E293B' } : {}) }}>
        <View style={styles.sectionHead}>
          <Text style={[styles.label, isDark && { color: '#F1F5F9' }]}>Leave Type</Text>
          <Text style={[styles.sectionHint, isDark && { color: '#94A3B8' }]}>Choose one</Text>
        </View>
        <View style={styles.chipWrap}>
          {LEAVE_TYPES.map((t) => {
            const meta = leaveMeta[t];
            const active = type === t;
            return (
              <TouchableOpacity
                key={t}
                activeOpacity={0.8}
                style={[
                  styles.typeChip,
                  isDark && { backgroundColor: '#111C30', borderColor: '#24324A' },
                  active && { backgroundColor: isDark ? '#172554' : '#EFF6FF', borderColor: isDark ? '#60A5FA' : '#93C5FD' },
                ]}
                onPress={() => setType(t)}
              >
                <Ionicons name={meta.icon} size={14} color={active ? (isDark ? '#93C5FD' : colors.primary) : (isDark ? '#94A3B8' : colors.textSecondary)} />
                <Text style={[styles.chipText, isDark && { color: '#CBD5E1' }, active && styles.chipTextActive, active && isDark && { color: '#BFDBFE' }]}>
                  {t}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={styles.sectionHead}>
          <Text style={[styles.label, isDark && { color: '#F1F5F9' }]}>Duration</Text>
          <Text style={[styles.sectionHint, isDark && { color: '#94A3B8' }]}>{dayCount ? `${dayCount} day${dayCount === 1 ? '' : 's'}` : 'Select dates'}</Text>
        </View>
        <View style={styles.dateRow}>
          <TextInput
            mode="outlined"
            label="From Date (YYYY-MM-DD)"
            value={fromDate}
            onChangeText={setFromDate}
            outlineColor={isDark ? '#334155' : '#CBD5E1'}
            activeOutlineColor={colors.primary}
            textColor={isDark ? '#F8FAFC' : colors.text}
            outlineStyle={styles.outline}
            style={[styles.input, { flex: 1 }, isDark && { backgroundColor: '#111C30' }]}
          />
          <TextInput
            mode="outlined"
            label="To Date (YYYY-MM-DD)"
            value={toDate}
            onChangeText={setToDate}
            outlineColor={isDark ? '#334155' : '#CBD5E1'}
            activeOutlineColor={colors.primary}
            textColor={isDark ? '#F8FAFC' : colors.text}
            outlineStyle={styles.outline}
            style={[styles.input, { flex: 1 }, isDark && { backgroundColor: '#111C30' }]}
          />
        </View>

        <View style={styles.sectionHead}>
          <Text style={[styles.label, isDark && { color: '#F1F5F9' }]}>Reason</Text>
          <Text style={[styles.sectionHint, isDark && { color: '#94A3B8' }]}>Required</Text>
        </View>
        <TextInput
          mode="outlined"
          label="Reason for leave"
          value={reason}
          onChangeText={setReason}
          multiline
          numberOfLines={4}
          placeholder="Brief reason for leave..."
          placeholderTextColor={isDark ? '#64748B' : '#94A3B8'}
          outlineColor={isDark ? '#334155' : '#CBD5E1'}
          activeOutlineColor={colors.primary}
          textColor={isDark ? '#F8FAFC' : colors.text}
          outlineStyle={styles.outline}
          style={[styles.input, styles.reasonInput, isDark && { backgroundColor: '#111C30' }]}
        />

        {error ? (
          <View style={[styles.errorBox, isDark && { backgroundColor: '#3A1212', borderColor: '#7F1D1D' }]}>
            <Ionicons name="alert-circle" size={16} color={isDark ? '#FCA5A5' : '#DC2626'} />
            <Text style={[styles.errorText, isDark && { color: '#FCA5A5' }]}>{error}</Text>
          </View>
        ) : null}

        {submitted ? (
          <View style={[styles.successBox, isDark && { backgroundColor: '#052E2B', borderColor: '#134E4A' }]}>
            <Ionicons name="checkmark-circle" size={18} color={isDark ? '#6EE7B7' : '#059669'} />
            <View style={{ flex: 1 }}>
              <Text style={[styles.successTitle, isDark && { color: '#D1FAE5' }]}>Request submitted</Text>
              <Text style={[styles.successText, isDark && { color: '#A7F3D0' }]}>Leave request submitted for approval.</Text>
            </View>
          </View>
        ) : null}

        <Button
          mode="contained"
          loading={loading}
          disabled={loading}
          onPress={handleSubmit}
          style={styles.btn}
          contentStyle={styles.btnContent}
          labelStyle={styles.btnLabel}
          icon="send-outline"
        >
          {loading ? 'Submitting...' : 'Submit Leave Request'}
        </Button>
      </Card>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  heroCard: { padding: 18, borderRadius: 22, gap: 14 },
  heroTop: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  heroIcon: { width: 52, height: 52, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  heroEyebrow: { color: colors.primary, fontSize: 11, fontWeight: '800', letterSpacing: 0.8 },
  heroTitle: { color: colors.navy, fontSize: 20, fontWeight: '900', marginTop: 4, letterSpacing: -0.3 },
  heroSub: { color: colors.textSecondary, fontSize: 12, marginTop: 4, fontWeight: '600' },
  heroHint: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 14,
    padding: 12,
  },
  heroHintText: { flex: 1, color: colors.textSecondary, fontSize: 12, lineHeight: 18, fontWeight: '500' },

  card: { gap: 14, borderRadius: 22, padding: 18 },
  sectionHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  label: { fontWeight: '800', color: colors.navy, fontSize: 14 },
  sectionHint: { color: colors.textMuted, fontSize: 11, fontWeight: '700' },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  typeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  chipText: { fontSize: 12, color: colors.textSecondary, fontWeight: '600' },
  chipTextActive: { color: colors.primary, fontWeight: '800' },
  dateRow: { flexDirection: 'row', gap: 10 },
  input: { backgroundColor: colors.surface },
  reasonInput: { minHeight: 96 },
  outline: { borderRadius: radius.md },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    padding: 12,
    borderRadius: 12,
  },
  errorText: { flex: 1, color: '#B91C1C', fontSize: 12, lineHeight: 18, fontWeight: '600' },
  successBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    backgroundColor: colors.successLight,
    borderWidth: 1,
    borderColor: '#A7F3D0',
    padding: 12,
    borderRadius: 14,
  },
  successTitle: { color: '#065F46', fontWeight: '800', fontSize: 13 },
  successText: { color: colors.success, fontWeight: '600', fontSize: 12, marginTop: 2 },
  btn: { borderRadius: 14, marginTop: 4 },
  btnContent: { height: 50 },
  btnLabel: { fontSize: 14, fontWeight: '800' },
});
