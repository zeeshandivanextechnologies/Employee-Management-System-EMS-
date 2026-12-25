import React, { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, Button, Text, TextInput } from 'react-native-paper';
import { Card, ScreenShell } from '../../components/AppUI';
import { colors, radius } from '../../theme/tokens';
import { useAppTheme } from '../../context/ThemeContext';
import { apiClient, getEmployeeCode } from '../../config/api';

export default function MyLoansScreen({ onBack }: { onBack?: () => void }) {
  const empCode = getEmployeeCode();
  const { isDark } = useAppTheme();
  const [advances, setAdvances] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [amount, setAmount] = useState('');
  const [installments, setInstallments] = useState('3');
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');

  const loadAdvances = () => {
    setLoading(true);
    apiClient
      .get('/payroll/advances')
      .then((r) => {
        const json = r.data;
        const list = Array.isArray(json?.advances) ? json.advances : [];
        setAdvances(list.filter((a: any) => !a.employeeCode || a.employeeCode === empCode));
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadAdvances();
  }, [empCode]);

  const handleApply = async () => {
    if (!amount) return;
    setError('');
    setSubmitting(true);
    try {
      const res = await apiClient.post('/payroll/advances', {
        employeeCode: empCode,
        employeeName: empCode,
        advanceType: 'Salary Advance',
        requestedAmount: Number(amount),
        installments: Number(installments || 1),
        reason: reason.trim(),
      });
      if (res.status >= 200 && res.status < 300) {
        setAmount('');
        setReason('');
        loadAdvances();
      } else {
        const d = res.data || {};
        setError(d?.message || d?.error || 'Failed to submit request');
      }
    } catch (err: any) {
      setError(err?.message || 'Unable to submit request');
    } finally {
      setSubmitting(false);
    }
  };

  const totalRequested = advances.reduce((sum, a) => sum + (Number(a?.requestedAmount) || 0), 0);
  const totalOutstanding = advances.reduce((sum, a) => sum + (Number(a?.outstandingBalance) || 0), 0);
  const pendingCount = advances.filter((a) => String(a?.status || 'Pending').toLowerCase() === 'pending').length;

  const getStatusTone = (status?: string) => {
    const s = String(status || 'Pending').toLowerCase();
    if (s === 'approved' || s === 'paid' || s === 'completed') {
      return {
        bg: isDark ? '#052E2B' : '#ECFDF5',
        border: isDark ? '#134E4A' : '#A7F3D0',
        fg: isDark ? '#6EE7B7' : '#059669',
        icon: 'checkmark-circle' as const,
      };
    }
    if (s === 'rejected' || s === 'cancelled') {
      return {
        bg: isDark ? '#3A1215' : '#FEF2F2',
        border: isDark ? '#7F1D1D' : '#FECACA',
        fg: isDark ? '#FCA5A5' : '#DC2626',
        icon: 'close-circle' as const,
      };
    }
    return {
      bg: isDark ? '#3A2505' : '#FFFBEB',
      border: isDark ? '#92400E' : '#FDE68A',
      fg: isDark ? '#FCD34D' : '#D97706',
      icon: 'time' as const,
    };
  };

  return (
    <ScreenShell title="Loans & Advances" subtitle="Apply for advance & track repayment" onBack={onBack}>
      <Card style={{ ...styles.heroCard, ...(isDark ? { backgroundColor: '#0F172A', borderColor: '#1E293B' } : {}) }}>
        <View style={styles.heroTop}>
          <View style={[styles.heroIcon, isDark && { backgroundColor: '#172554' }]}>
            <Ionicons name="cash-outline" size={24} color={isDark ? '#93C5FD' : colors.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.heroEyebrow, isDark && { color: '#93C5FD' }]}>SALARY ADVANCE</Text>
            <Text style={[styles.heroTitle, isDark && { color: '#F8FAFC' }]}>Loans & Advances</Text>
            <Text style={[styles.heroSub, isDark && { color: '#94A3B8' }]}>
              Request an advance and track repayment status in one place.
            </Text>
          </View>
        </View>

        <View style={styles.summaryRow}>
          <View style={[styles.summaryTile, isDark && { backgroundColor: '#111C30', borderColor: '#24324A' }]}>
            <Text style={[styles.summaryVal, isDark && { color: '#F1F5F9' }]}>{advances.length}</Text>
            <Text style={[styles.summaryLabel, isDark && { color: '#94A3B8' }]}>Requests</Text>
          </View>
          <View style={[styles.summaryTile, isDark && { backgroundColor: '#111C30', borderColor: '#24324A' }]}>
            <Text style={[styles.summaryVal, { color: isDark ? '#FCD34D' : '#D97706' }]}>{pendingCount}</Text>
            <Text style={[styles.summaryLabel, isDark && { color: '#94A3B8' }]}>Pending</Text>
          </View>
          <View style={[styles.summaryTile, isDark && { backgroundColor: '#111C30', borderColor: '#24324A' }]}>
            <Text style={[styles.summaryVal, { color: isDark ? '#93C5FD' : colors.primary }]} numberOfLines={1}>
              ₹{totalOutstanding.toLocaleString('en-IN')}
            </Text>
            <Text style={[styles.summaryLabel, isDark && { color: '#94A3B8' }]}>Outstanding</Text>
          </View>
        </View>
      </Card>

      <Card style={{ ...styles.card, ...(isDark ? { backgroundColor: '#0F172A', borderColor: '#1E293B' } : {}) }}>
        <View style={styles.sectionHead}>
          <View style={[styles.sectionIcon, isDark && { backgroundColor: '#172554' }]}>
            <Ionicons name="add-circle-outline" size={18} color={isDark ? '#93C5FD' : colors.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.sectionTitle, isDark && { color: '#F1F5F9' }]}>Apply for Salary Advance</Text>
            <Text style={[styles.sectionSub, isDark && { color: '#94A3B8' }]}>Enter amount, repayment months, and reason.</Text>
          </View>
        </View>

        <View style={styles.field}>
          <View style={styles.fieldLabelRow}>
            <Ionicons name="wallet-outline" size={14} color={isDark ? '#93C5FD' : colors.primary} />
            <Text style={[styles.fieldLabel, isDark && { color: '#CBD5E1' }]}>Amount (INR)</Text>
          </View>
          <TextInput
            mode="outlined"
            dense
            label="Amount (INR)"
            keyboardType="numeric"
            value={amount}
            onChangeText={setAmount}
            placeholder="Enter amount"
            outlineColor={isDark ? '#334155' : '#CBD5E1'}
            activeOutlineColor={colors.primary}
            textColor={isDark ? '#F8FAFC' : colors.text}
            placeholderTextColor={isDark ? '#64748B' : '#94A3B8'}
            style={[styles.input, isDark && { backgroundColor: '#111C30' }]}
            outlineStyle={styles.outline}
            left={<TextInput.Affix text="₹" textStyle={{ color: isDark ? '#94A3B8' : colors.textMuted, fontWeight: '700' }} />}
          />
        </View>

        <View style={styles.field}>
          <View style={styles.fieldLabelRow}>
            <Ionicons name="calendar-outline" size={14} color={isDark ? '#93C5FD' : colors.primary} />
            <Text style={[styles.fieldLabel, isDark && { color: '#CBD5E1' }]}>Installments (Months)</Text>
          </View>
          <TextInput
            mode="outlined"
            dense
            label="Installments (Months)"
            keyboardType="numeric"
            value={installments}
            onChangeText={setInstallments}
            placeholder="3"
            outlineColor={isDark ? '#334155' : '#CBD5E1'}
            activeOutlineColor={colors.primary}
            textColor={isDark ? '#F8FAFC' : colors.text}
            placeholderTextColor={isDark ? '#64748B' : '#94A3B8'}
            style={[styles.input, isDark && { backgroundColor: '#111C30' }]}
            outlineStyle={styles.outline}
          />
        </View>

        <View style={styles.field}>
          <View style={styles.fieldLabelRow}>
            <Ionicons name="document-text-outline" size={14} color={isDark ? '#93C5FD' : colors.primary} />
            <Text style={[styles.fieldLabel, isDark && { color: '#CBD5E1' }]}>Reason</Text>
          </View>
          <TextInput
            mode="outlined"
            dense
            label="Reason"
            value={reason}
            onChangeText={setReason}
            placeholder="Why do you need this advance?"
            multiline
            outlineColor={isDark ? '#334155' : '#CBD5E1'}
            activeOutlineColor={colors.primary}
            textColor={isDark ? '#F8FAFC' : colors.text}
            placeholderTextColor={isDark ? '#64748B' : '#94A3B8'}
            style={[styles.input, styles.reasonInput, isDark && { backgroundColor: '#111C30' }]}
            outlineStyle={styles.outline}
          />
        </View>

        {error ? (
          <View style={[styles.errorBox, { backgroundColor: isDark ? '#450A0A' : '#FEF2F2', borderColor: isDark ? '#7F1D1D' : '#FECACA' }]}>
            <Ionicons name="alert-circle-outline" size={16} color={isDark ? '#FCA5A5' : colors.danger} />
            <Text style={[styles.errorText, { color: isDark ? '#FCA5A5' : colors.danger }]}>{error}</Text>
          </View>
        ) : null}

        <Button
          mode="contained"
          onPress={handleApply}
          disabled={!amount || submitting}
          loading={submitting}
          style={styles.submitBtn}
          contentStyle={styles.submitBtnContent}
          labelStyle={styles.submitBtnLabel}
          icon="send-outline"
        >
          Submit Request
        </Button>
      </Card>

      <View style={styles.listHeader}>
        <View>
          <Text style={[styles.listTitle, isDark && { color: '#F1F5F9' }]}>My Requests</Text>
          <Text style={[styles.listSub, isDark && { color: '#94A3B8' }]}>
            {loading ? 'Loading requests...' : `${advances.length} request${advances.length === 1 ? '' : 's'} found`}
          </Text>
        </View>
        <View style={[styles.totalPill, isDark && { backgroundColor: '#172554', borderColor: '#1D4ED8' }]}>
          <Text style={[styles.totalPillText, isDark && { color: '#BFDBFE' }]}>
            ₹{totalRequested.toLocaleString('en-IN')} requested
          </Text>
        </View>
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={isDark ? '#93C5FD' : colors.primary} />
          <Text style={[styles.muted, isDark && { color: '#94A3B8' }]}>Loading advances...</Text>
        </View>
      ) : advances.length === 0 ? (
        <Card style={{ ...styles.emptyCard, ...(isDark ? { backgroundColor: '#0F172A', borderColor: '#1E293B' } : {}) }}>
          <View style={[styles.emptyIcon, isDark && { backgroundColor: '#172554' }]}>
            <Ionicons name="cash-outline" size={26} color={isDark ? '#93C5FD' : colors.primary} />
          </View>
          <Text style={[styles.emptyTitle, isDark && { color: '#F1F5F9' }]}>No requests yet</Text>
          <Text style={[styles.muted, isDark && { color: '#94A3B8' }]}>No loan or advance requests found.</Text>
        </Card>
      ) : (
        advances.map((a, i) => {
          const tone = getStatusTone(a?.status);
          const requested = Number(a?.requestedAmount || 0);
          const outstanding = Number(a?.outstandingBalance || 0);
          const paid = Math.max(0, requested - outstanding);
          const progress = requested > 0 ? Math.min(1, paid / requested) : 0;
          return (
            <Card key={a.id || i} style={{ ...styles.requestCard, ...(isDark ? { backgroundColor: '#0F172A', borderColor: '#1E293B' } : {}) }}>
              <View style={styles.row}>
                <View style={styles.requestLead}>
                  <View style={[styles.requestIcon, { backgroundColor: isDark ? '#111C30' : '#F8FAFC', borderColor: isDark ? '#24324A' : '#E2E8F0' }]}>
                    <Ionicons name="receipt-outline" size={18} color={isDark ? '#93C5FD' : colors.primary} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.requestType, isDark && { color: '#F8FAFC' }]} numberOfLines={1}>
                      {a.advanceType || 'Salary Advance'}
                    </Text>
                    <Text style={[styles.requestMeta, isDark && { color: '#94A3B8' }]} numberOfLines={1}>
                      {a.installments ? `${a.installments} installment(s)` : 'Repayment plan'}{a.reason ? ` • ${a.reason}` : ''}
                    </Text>
                  </View>
                </View>
                <View style={[styles.statusChip, { backgroundColor: tone.bg, borderColor: tone.border }]}>
                  <Ionicons name={tone.icon} size={12} color={tone.fg} />
                  <Text style={[styles.statusChipText, { color: tone.fg }]}>{a.status || 'Pending'}</Text>
                </View>
              </View>

              <View style={styles.amountRow}>
                <View style={styles.amountBlock}>
                  <Text style={[styles.amountLabel, isDark && { color: '#94A3B8' }]}>Requested</Text>
                  <Text style={[styles.amountValue, isDark && { color: '#F1F5F9' }]}>₹{requested.toLocaleString('en-IN')}</Text>
                </View>
                <View style={styles.amountBlock}>
                  <Text style={[styles.amountLabel, isDark && { color: '#94A3B8' }]}>Outstanding</Text>
                  <Text style={[styles.amountValue, { color: isDark ? '#FCD34D' : '#D97706' }]}>₹{outstanding.toLocaleString('en-IN')}</Text>
                </View>
              </View>

              <View style={styles.progressWrap}>
                <View style={styles.progressMeta}>
                  <Text style={[styles.progressLabel, isDark && { color: '#94A3B8' }]}>Repayment progress</Text>
                  <Text style={[styles.progressPct, isDark && { color: '#CBD5E1' }]}>{Math.round(progress * 100)}%</Text>
                </View>
                <View style={[styles.progressTrack, isDark && { backgroundColor: '#1E293B' }]}>
                  <View style={[styles.progressFill, { width: `${Math.round(progress * 100)}%`, backgroundColor: isDark ? '#60A5FA' : colors.primary }]} />
                </View>
              </View>
            </Card>
          );
        })
      )}
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  heroCard: { padding: 18, borderRadius: 22, gap: 16, borderWidth: 1, borderColor: '#E2E8F0' },
  heroTop: { flexDirection: 'row', alignItems: 'flex-start', gap: 14 },
  heroIcon: { width: 52, height: 52, borderRadius: 16, backgroundColor: '#EFF6FF', alignItems: 'center', justifyContent: 'center' },
  heroEyebrow: { color: colors.primary, fontSize: 11, fontWeight: '800', letterSpacing: 0.8 },
  heroTitle: { color: colors.navy, fontSize: 22, fontWeight: '900', marginTop: 4, letterSpacing: -0.4 },
  heroSub: { color: colors.textSecondary, fontSize: 12, marginTop: 6, lineHeight: 18, fontWeight: '500' },
  summaryRow: { flexDirection: 'row', gap: 10 },
  summaryTile: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 8,
    gap: 3,
  },
  summaryVal: { color: colors.navy, fontSize: 16, fontWeight: '900' },
  summaryLabel: { color: colors.textMuted, fontSize: 10, fontWeight: '700' },

  card: { marginBottom: 14, borderRadius: 22, padding: 18, gap: 14, borderWidth: 1, borderColor: '#E2E8F0' },
  sectionHead: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  sectionIcon: { width: 38, height: 38, borderRadius: 12, backgroundColor: '#EFF6FF', alignItems: 'center', justifyContent: 'center' },
  sectionTitle: { color: colors.navy, fontWeight: '900', fontSize: 16 },
  sectionSub: { color: colors.textSecondary, fontSize: 12, marginTop: 4, lineHeight: 18 },
  field: { gap: 8 },
  fieldLabelRow: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  fieldLabel: { color: colors.textSecondary, fontSize: 12, fontWeight: '800' },
  input: { backgroundColor: colors.surface },
  reasonInput: { minHeight: 72 },
  outline: { borderRadius: 12 },
  errorBox: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 12, borderRadius: 12, borderWidth: 1 },
  errorText: { fontSize: 12, fontWeight: '700', flex: 1 },
  submitBtn: { borderRadius: 14, marginTop: 2 },
  submitBtnContent: { height: 48 },
  submitBtnLabel: { fontSize: 14, fontWeight: '800' },

  listHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, marginBottom: 10, marginTop: 2 },
  listTitle: { color: colors.navy, fontSize: 16, fontWeight: '900' },
  listSub: { color: colors.textSecondary, fontSize: 12, marginTop: 3, fontWeight: '600' },
  totalPill: { backgroundColor: '#EFF6FF', borderWidth: 1, borderColor: '#BFDBFE', paddingHorizontal: 10, paddingVertical: 7, borderRadius: 999 },
  totalPillText: { color: colors.primary, fontSize: 10, fontWeight: '800' },

  center: { paddingVertical: 32, alignItems: 'center', gap: 10 },
  emptyCard: { alignItems: 'center', paddingVertical: 28, gap: 8, borderRadius: 20 },
  emptyIcon: { width: 54, height: 54, borderRadius: 16, backgroundColor: '#EFF6FF', alignItems: 'center', justifyContent: 'center', marginBottom: 2 },
  emptyTitle: { color: colors.navy, fontSize: 16, fontWeight: '800' },
  muted: { color: colors.textMuted, textAlign: 'center', fontSize: 13, lineHeight: 19 },

  requestCard: { marginBottom: 12, borderRadius: 18, padding: 16, gap: 14, borderWidth: 1, borderColor: '#E2E8F0' },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 },
  requestLead: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, flex: 1 },
  requestIcon: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center', borderWidth: 1 },
  requestType: { color: colors.text, fontSize: 14, fontWeight: '800' },
  requestMeta: { color: colors.textMuted, fontSize: 11, marginTop: 3, lineHeight: 16, fontWeight: '500' },
  statusChip: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 9, paddingVertical: 6, borderRadius: 999, borderWidth: 1 },
  statusChipText: { fontSize: 10, fontWeight: '800' },

  amountRow: { flexDirection: 'row', gap: 12 },
  amountBlock: { flex: 1, gap: 3 },
  amountLabel: { color: colors.textMuted, fontSize: 10, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.3 },
  amountValue: { color: colors.text, fontSize: 17, fontWeight: '900' },

  progressWrap: { gap: 7 },
  progressMeta: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  progressLabel: { color: colors.textMuted, fontSize: 11, fontWeight: '700' },
  progressPct: { color: colors.textSecondary, fontSize: 11, fontWeight: '800' },
  progressTrack: { height: 8, borderRadius: 999, backgroundColor: '#E2E8F0', overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 999 },
});