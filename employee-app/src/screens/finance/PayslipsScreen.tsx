import React, { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, Button, Text } from 'react-native-paper';
import { Card, ScreenShell } from '../../components/AppUI';
import { colors, radius } from '../../theme/tokens';
import { useAppTheme } from '../../context/ThemeContext';
import { apiClient, getEmployeeCode } from '../../config/api';

export default function PayslipsScreen({ onBack }: { onBack?: () => void }) {
  const empCode = getEmployeeCode();
  const { isDark } = useAppTheme();
  const [payslips, setPayslips] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    apiClient
      .get('/payroll')
      .then((res) => {
        const data = res.data;
        if (!active) return;
        const rows = Array.isArray(data?.data)
          ? data.data
          : Array.isArray(data?.payrolls)
          ? data.payrolls
          : [];
        const mine = rows.filter(
          (p: any) =>
            !p.employeeId && !p.employeeCode
              ? true
              : p.employeeId === empCode || p.employeeCode === empCode
        );
        setPayslips(mine);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [empCode]);

  const totalNet = payslips.reduce((sum, p) => sum + (Number(p?.netSalary ?? p?.netPay ?? 0) || 0), 0);
  const latestMonth = payslips[0]?.salaryMonth || payslips[0]?.month || '—';
  const paidCount = payslips.filter((p) => String(p?.status || 'Paid').toLowerCase() === 'paid').length;

  const getStatusTone = (status?: string) => {
    const s = String(status || 'Paid').toLowerCase();
    if (s === 'paid' || s === 'processed' || s === 'completed') {
      return {
        bg: isDark ? '#052E2B' : '#ECFDF5',
        border: isDark ? '#134E4A' : '#A7F3D0',
        fg: isDark ? '#6EE7B7' : '#059669',
        icon: 'checkmark-circle' as const,
      };
    }
    if (s === 'pending' || s === 'processing') {
      return {
        bg: isDark ? '#3A2505' : '#FFFBEB',
        border: isDark ? '#92400E' : '#FDE68A',
        fg: isDark ? '#FCD34D' : '#D97706',
        icon: 'time' as const,
      };
    }
    return {
      bg: isDark ? '#1E293B' : '#F8FAFC',
      border: isDark ? '#334155' : '#E2E8F0',
      fg: isDark ? '#CBD5E1' : colors.textSecondary,
      icon: 'document-text-outline' as const,
    };
  };

  return (
    <ScreenShell title="Salary Slips" subtitle="Monthly payslips & Form 16" onBack={onBack}>
      <Card style={{ ...styles.heroCard, ...(isDark ? { backgroundColor: '#0F172A', borderColor: '#1E293B' } : {}) }}>
        <View style={styles.heroTop}>
          <View style={[styles.heroIcon, isDark && { backgroundColor: '#172554' }]}>
            <Ionicons name="document-text-outline" size={24} color={isDark ? '#93C5FD' : colors.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.heroEyebrow, isDark && { color: '#93C5FD' }]}>PAYROLL</Text>
            <Text style={[styles.heroTitle, isDark && { color: '#F8FAFC' }]}>Salary Slips</Text>
            <Text style={[styles.heroSub, isDark && { color: '#94A3B8' }]}>
              Access your monthly payslips and download PDF copies.
            </Text>
          </View>
        </View>

        <View style={styles.summaryRow}>
          <View style={[styles.summaryTile, isDark && { backgroundColor: '#111C30', borderColor: '#24324A' }]}>
            <Text style={[styles.summaryVal, isDark && { color: '#F1F5F9' }]}>{payslips.length}</Text>
            <Text style={[styles.summaryLabel, isDark && { color: '#94A3B8' }]}>Payslips</Text>
          </View>
          <View style={[styles.summaryTile, isDark && { backgroundColor: '#111C30', borderColor: '#24324A' }]}>
            <Text style={[styles.summaryVal, { color: isDark ? '#6EE7B7' : '#059669' }]}>{paidCount}</Text>
            <Text style={[styles.summaryLabel, isDark && { color: '#94A3B8' }]}>Paid</Text>
          </View>
          <View style={[styles.summaryTile, isDark && { backgroundColor: '#111C30', borderColor: '#24324A' }]}>
            <Text style={[styles.summaryVal, { color: isDark ? '#93C5FD' : colors.primary }]} numberOfLines={1}>
              ₹{totalNet.toLocaleString('en-IN')}
            </Text>
            <Text style={[styles.summaryLabel, isDark && { color: '#94A3B8' }]}>Total Net</Text>
          </View>
        </View>

        <View style={[styles.latestBar, isDark && { backgroundColor: '#111C30', borderColor: '#24324A' }]}>
          <View style={styles.latestLeft}>
            <Ionicons name="calendar-outline" size={15} color={isDark ? '#93C5FD' : colors.primary} />
            <Text style={[styles.latestLabel, isDark && { color: '#94A3B8' }]}>Latest payslip</Text>
          </View>
          <Text style={[styles.latestValue, isDark && { color: '#F1F5F9' }]} numberOfLines={1}>{latestMonth}</Text>
        </View>
      </Card>

      <View style={styles.listHeader}>
        <View>
          <Text style={[styles.listTitle, isDark && { color: '#F1F5F9' }]}>Payslip History</Text>
          <Text style={[styles.listSub, isDark && { color: '#94A3B8' }]}>
            {loading ? 'Loading payslips...' : `${payslips.length} record${payslips.length === 1 ? '' : 's'}`}
          </Text>
        </View>
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="small" color={isDark ? '#93C5FD' : colors.primary} />
          <Text style={[styles.mutedText, isDark && { color: '#94A3B8' }]}>Loading payslips...</Text>
        </View>
      ) : payslips.length === 0 ? (
        <Card style={{ ...styles.emptyCard, ...(isDark ? { backgroundColor: '#0F172A', borderColor: '#1E293B' } : {}) }}>
          <View style={[styles.emptyIcon, isDark && { backgroundColor: '#172554' }]}>
            <Ionicons name="document-text-outline" size={26} color={isDark ? '#93C5FD' : colors.primary} />
          </View>
          <Text style={[styles.month, isDark && { color: '#F1F5F9' }]}>No payslips generated yet</Text>
          <Text style={[styles.mutedText, isDark && { color: '#94A3B8' }]}>Your monthly salary slips will appear here.</Text>
        </Card>
      ) : (
        payslips.map((p, idx) => {
          const month = p.salaryMonth || p.month || 'Monthly Payslip';
          const net = p.netSalary ?? p.netPay ?? 0;
          const gross = p.grossSalary ?? p.grossPay;
          const status = p.status || 'Paid';
          const tone = getStatusTone(status);
          return (
            <Card key={p.id || idx} style={{ ...styles.card, ...(isDark ? { backgroundColor: '#0F172A', borderColor: '#1E293B' } : {}) }}>
              <View style={styles.row}>
                <View style={styles.cardLead}>
                  <View style={[styles.iconBox, isDark && { backgroundColor: '#172554' }]}>
                    <Ionicons name="receipt-outline" size={18} color={isDark ? '#93C5FD' : colors.primary} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.month, isDark && { color: '#F1F5F9' }]} numberOfLines={1}>
                      {month}
                    </Text>
                    <Text style={[styles.net, isDark && { color: '#94A3B8' }]}>
                      Net Pay: ₹{Number(net).toLocaleString('en-IN')}
                    </Text>
                  </View>
                </View>
                <View style={[styles.statusChip, { backgroundColor: tone.bg, borderColor: tone.border }]}>
                  <Ionicons name={tone.icon} size={12} color={tone.fg} />
                  <Text style={[styles.statusChipText, { color: tone.fg }]}>{status}</Text>
                </View>
              </View>

              <View style={[styles.metaRow, isDark && { backgroundColor: '#111C30', borderColor: '#24324A' }]}>
                <View style={styles.metaItem}>
                  <Text style={[styles.metaLabel, isDark && { color: '#94A3B8' }]}>Net Pay</Text>
                  <Text style={[styles.metaValue, { color: isDark ? '#93C5FD' : colors.primary }]}>
                    ₹{Number(net).toLocaleString('en-IN')}
                  </Text>
                </View>
                <View style={[styles.metaDivider, isDark && { backgroundColor: '#24324A' }]} />
                <View style={styles.metaItem}>
                  <Text style={[styles.metaLabel, isDark && { color: '#94A3B8' }]}>Gross</Text>
                  <Text style={[styles.metaValue, isDark && { color: '#F1F5F9' }]}>
                    {gross !== undefined && gross !== null && gross !== '' ? `₹${Number(gross).toLocaleString('en-IN')}` : '—'}
                  </Text>
                </View>
              </View>

              <Button
                mode="outlined"
                icon="download"
                style={[styles.btn, isDark && { borderColor: '#334155' }]}
                contentStyle={styles.btnContent}
                textColor={isDark ? '#CBD5E1' : colors.primary}
              >
                Download PDF
              </Button>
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
  latestBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 11,
  },
  latestLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  latestLabel: { color: colors.textMuted, fontSize: 12, fontWeight: '700' },
  latestValue: { color: colors.navy, fontSize: 12, fontWeight: '800', flexShrink: 1 },

  listHeader: { marginBottom: 10, marginTop: 2 },
  listTitle: { color: colors.navy, fontSize: 16, fontWeight: '900' },
  listSub: { color: colors.textSecondary, fontSize: 12, marginTop: 3, fontWeight: '600' },

  center: { paddingVertical: 28, alignItems: 'center', gap: 10 },
  emptyCard: { alignItems: 'center', paddingVertical: 28, gap: 8, borderRadius: 20 },
  emptyIcon: { width: 54, height: 54, borderRadius: 16, backgroundColor: '#EFF6FF', alignItems: 'center', justifyContent: 'center', marginBottom: 2 },
  mutedText: { color: colors.textMuted, textAlign: 'center', fontSize: 13, lineHeight: 19 },

  card: { gap: 12, borderRadius: 18, padding: 16, borderWidth: 1, borderColor: '#E2E8F0' },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 },
  cardLead: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, flex: 1 },
  iconBox: { width: 38, height: 38, borderRadius: 12, backgroundColor: '#EFF6FF', alignItems: 'center', justifyContent: 'center' },
  month: { fontWeight: '800', color: colors.navy, fontSize: 15 },
  net: { color: colors.textSecondary, fontWeight: '600', marginTop: 3, fontSize: 12 },
  statusChip: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 9, paddingVertical: 6, borderRadius: 999, borderWidth: 1 },
  statusChipText: { fontSize: 10, fontWeight: '800' },

  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 14,
    padding: 12,
    gap: 10,
  },
  metaItem: { flex: 1, gap: 3 },
  metaDivider: { width: 1, height: 30, backgroundColor: '#E2E8F0' },
  metaLabel: { color: colors.textMuted, fontSize: 10, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.3 },
  metaValue: { color: colors.text, fontSize: 15, fontWeight: '900' },

  btn: { borderRadius: radius.md, borderColor: '#CBD5E1' },
  btnContent: { height: 44 },
});