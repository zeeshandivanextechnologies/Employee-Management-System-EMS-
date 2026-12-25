import React, { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, Button, Divider, Text } from 'react-native-paper';
import { Card, ScreenShell } from '../../components/AppUI';
import { colors } from '../../theme/tokens';
import { useAppTheme } from '../../context/ThemeContext';
import { apiClient, getEmployeeCode } from '../../config/api';

export default function SalaryDetailsScreen({
  onBack,
  onNavigate,
}: {
  onBack?: () => void;
  onNavigate?: (s: string) => void;
}) {
  const empCode = getEmployeeCode();
  const { isDark } = useAppTheme();
  const [salary, setSalary] = useState<any>(null);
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
        const mine = rows.find(
          (p: any) => p.employeeId === empCode || p.employeeCode === empCode
        );
        setSalary(mine || rows[0] || null);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [empCode]);

  const netPay = Number(salary?.netSalary ?? salary?.netPay ?? 0);
  const grossPay = Number(salary?.grossSalary ?? salary?.grossPay ?? netPay);
  const annualCtc = grossPay * 12;

  const breakdown = [
    { label: 'Basic Salary', value: `₹${Number(salary?.basicSalary || 0).toLocaleString('en-IN')}`, type: 'earning' },
    { label: 'HRA', value: `₹${Number(salary?.hra || 0).toLocaleString('en-IN')}`, type: 'earning' },
    { label: 'Conveyance Allowance', value: `₹${Number(salary?.conveyanceAllowance || 0).toLocaleString('en-IN')}`, type: 'earning' },
    { label: 'Medical Allowance', value: `₹${Number(salary?.medicalAllowance || 0).toLocaleString('en-IN')}`, type: 'earning' },
    { label: 'Special Allowance', value: `₹${Number(salary?.specialAllowance || 0).toLocaleString('en-IN')}`, type: 'earning' },
    { label: 'Provident Fund (PF)', value: `-₹${Number(salary?.pf || 0).toLocaleString('en-IN')}`, type: 'deduction' },
    { label: 'Professional Tax', value: `-₹${Number(salary?.professionalTax || 0).toLocaleString('en-IN')}`, type: 'deduction' },
    { label: 'TDS / Income Tax', value: `-₹${Number(salary?.tds || 0).toLocaleString('en-IN')}`, type: 'deduction' },
  ];

  const earningsTotal =
    Number(salary?.basicSalary || 0) +
    Number(salary?.hra || 0) +
    Number(salary?.conveyanceAllowance || 0) +
    Number(salary?.medicalAllowance || 0) +
    Number(salary?.specialAllowance || 0);
  const deductionsTotal =
    Number(salary?.pf || 0) + Number(salary?.professionalTax || 0) + Number(salary?.tds || 0);

  return (
    <ScreenShell title="My Salary" subtitle="Monthly structure & CTC breakdown" onBack={onBack}>
      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="small" color={isDark ? '#93C5FD' : colors.primary} />
          <Text style={[styles.loadingText, isDark && { color: '#94A3B8' }]}>Loading salary details...</Text>
        </View>
      ) : (
        <>
          <Card style={{ ...styles.heroCard, ...(isDark ? { backgroundColor: '#0F172A', borderColor: '#1E293B' } : {}) }}>
            <View style={styles.heroTop}>
              <View style={[styles.heroIcon, isDark && { backgroundColor: '#172554' }]}>
                <Ionicons name="wallet-outline" size={24} color={isDark ? '#93C5FD' : colors.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.heroEyebrow, isDark && { color: '#93C5FD' }]}>COMPENSATION</Text>
                <Text style={[styles.heroTitle, isDark && { color: '#F8FAFC' }]}>My Salary</Text>
                <Text style={[styles.heroSub, isDark && { color: '#94A3B8' }]}>
                  Monthly structure, deductions and CTC overview.
                </Text>
              </View>
            </View>

            <View style={[styles.netPayPanel, isDark && { backgroundColor: '#111C30', borderColor: '#24324A' }]}>
              <View style={styles.netPayTop}>
                <Text style={[styles.netPayLabel, isDark && { color: '#94A3B8' }]}>Net Monthly In-Hand Salary</Text>
                <View style={[styles.ctcBadge, isDark && { backgroundColor: '#172554', borderColor: '#1D4ED8' }]}>
                  <Text style={[styles.ctcBadgeText, isDark && { color: '#BFDBFE' }]}>
                    Annual CTC: ₹{annualCtc.toLocaleString('en-IN')}
                  </Text>
                </View>
              </View>
              <Text style={[styles.netPay, isDark && { color: '#F8FAFC' }]}>₹{netPay.toLocaleString('en-IN')}</Text>
              <Text style={[styles.netPayHint, isDark && { color: '#64748B' }]}>Based on latest payroll record</Text>
            </View>

            <View style={styles.summaryRow}>
              <View style={[styles.summaryTile, isDark && { backgroundColor: '#111C30', borderColor: '#24324A' }]}>
                <Text style={[styles.summaryLabel, isDark && { color: '#94A3B8' }]}>Gross</Text>
                <Text style={[styles.summaryVal, { color: isDark ? '#6EE7B7' : '#059669' }]} numberOfLines={1}>
                  ₹{grossPay.toLocaleString('en-IN')}
                </Text>
              </View>
              <View style={[styles.summaryTile, isDark && { backgroundColor: '#111C30', borderColor: '#24324A' }]}>
                <Text style={[styles.summaryLabel, isDark && { color: '#94A3B8' }]}>Deductions</Text>
                <Text style={[styles.summaryVal, { color: isDark ? '#FCA5A5' : '#DC2626' }]} numberOfLines={1}>
                  ₹{deductionsTotal.toLocaleString('en-IN')}
                </Text>
              </View>
              <View style={[styles.summaryTile, isDark && { backgroundColor: '#111C30', borderColor: '#24324A' }]}>
                <Text style={[styles.summaryLabel, isDark && { color: '#94A3B8' }]}>Net Pay</Text>
                <Text style={[styles.summaryVal, { color: isDark ? '#93C5FD' : colors.primary }]} numberOfLines={1}>
                  ₹{netPay.toLocaleString('en-IN')}
                </Text>
              </View>
            </View>
          </Card>

          <Card style={{ ...styles.card, ...(isDark ? { backgroundColor: '#0F172A', borderColor: '#1E293B' } : {}) }}>
            <View style={styles.sectionHead}>
              <View style={[styles.sectionIcon, isDark && { backgroundColor: '#172554' }]}>
                <Ionicons name="list-outline" size={18} color={isDark ? '#93C5FD' : colors.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.sectionTitle, isDark && { color: '#F1F5F9' }]}>Earnings &amp; Deductions</Text>
                <Text style={[styles.sectionSub, isDark && { color: '#94A3B8' }]}>
                  Detailed monthly salary components.
                </Text>
              </View>
            </View>

            <View style={styles.totalsRow}>
              <View style={[styles.totalPill, { backgroundColor: isDark ? '#052E2B' : '#ECFDF5', borderColor: isDark ? '#134E4A' : '#A7F3D0' }]}>
                <Text style={[styles.totalPillLabel, { color: isDark ? '#A7F3D0' : '#047857' }]}>Earnings</Text>
                <Text style={[styles.totalPillValue, { color: isDark ? '#6EE7B7' : '#059669' }]}>₹{earningsTotal.toLocaleString('en-IN')}</Text>
              </View>
              <View style={[styles.totalPill, { backgroundColor: isDark ? '#3A1215' : '#FEF2F2', borderColor: isDark ? '#7F1D1D' : '#FECACA' }]}>
                <Text style={[styles.totalPillLabel, { color: isDark ? '#FECACA' : '#B91C1C' }]}>Deductions</Text>
                <Text style={[styles.totalPillValue, { color: isDark ? '#FCA5A5' : '#DC2626' }]}>₹{deductionsTotal.toLocaleString('en-IN')}</Text>
              </View>
            </View>

            <View style={[styles.breakdownList, isDark && { borderColor: '#1E293B' }]}>
              {breakdown.map((item, idx) => {
                const isDeduction = item.type === 'deduction';
                return (
                  <View key={item.label}>
                    <View style={styles.row}>
                      <View style={styles.rowLeft}>
                        <View
                          style={[
                            styles.rowIcon,
                            { backgroundColor: isDark ? (isDeduction ? '#3A1215' : '#052E2B') : (isDeduction ? '#FEF2F2' : '#ECFDF5') },
                          ]}
                        >
                          <Ionicons
                            name={isDeduction ? 'remove-circle-outline' : 'add-circle-outline'}
                            size={15}
                            color={isDeduction ? (isDark ? '#FCA5A5' : colors.danger) : (isDark ? '#6EE7B7' : colors.success)}
                          />
                        </View>
                        <Text style={[styles.label, isDark && { color: '#E2E8F0' }]}>{item.label}</Text>
                      </View>
                      <Text
                        style={[
                          styles.value,
                          { color: isDeduction ? (isDark ? '#FCA5A5' : colors.danger) : (isDark ? '#6EE7B7' : colors.success) },
                        ]}
                      >
                        {item.value}
                      </Text>
                    </View>
                    {idx < breakdown.length - 1 ? <Divider style={isDark ? { backgroundColor: '#1E293B' } : undefined} /> : null}
                  </View>
                );
              })}
            </View>
          </Card>
        </>
      )}

      {salary ? (
        <Card style={{ ...styles.card, ...(isDark ? { backgroundColor: '#0F172A', borderColor: '#1E293B' } : {}) }}>
          <View style={styles.sectionHead}>
            <View style={[styles.sectionIcon, { backgroundColor: isDark ? '#052E2B' : '#ECFDF5' }]}>
              <Ionicons name="pie-chart-outline" size={18} color={isDark ? '#6EE7B7' : '#059669'} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.sectionTitle, isDark && { color: '#F1F5F9' }]}>Earnings vs Deductions</Text>
              <Text style={[styles.sectionSub, isDark && { color: '#94A3B8' }]}>Net ratio based on gross and deductions.</Text>
            </View>
            <Text style={[styles.netRatioLabel, isDark && { color: '#94A3B8' }]}>Net Ratio</Text>
          </View>
          {(() => {
            const gross = Number(salary.grossSalary || salary.gross_salary || salary.basicSalary || 0);
            const ded = Number(salary.totalDeductions || salary.deductions || 0);
            const total = Math.max(1, gross + ded);
            const earnPct = Math.round((gross / total) * 100);
            const dedPct = 100 - earnPct;
            return (
              <View style={styles.ratioWrap}>
                <View style={[styles.ratioTrack, isDark && { backgroundColor: '#1E293B' }]}>
                  <View style={{ width: `${earnPct}%`, backgroundColor: colors.success }} />
                  <View style={{ width: `${dedPct}%`, backgroundColor: colors.danger }} />
                </View>
                <View style={styles.ratioLegend}>
                  <View style={styles.legendItem}>
                    <View style={[styles.legendDot, { backgroundColor: colors.success }]} />
                    <Text style={[styles.legendText, { color: isDark ? '#6EE7B7' : colors.success }]}>
                      Earnings: {earnPct}%
                    </Text>
                  </View>
                  <View style={styles.legendItem}>
                    <View style={[styles.legendDot, { backgroundColor: colors.danger }]} />
                    <Text style={[styles.legendText, { color: isDark ? '#FCA5A5' : colors.danger }]}>
                      Deductions: {dedPct}%
                    </Text>
                  </View>
                </View>
              </View>
            );
          })()}
        </Card>
      ) : null}

      <Button
        mode="outlined"
        icon="file-document-outline"
        onPress={() => onNavigate?.('My Documents')}
        style={[styles.docBtn, isDark && { borderColor: '#334155' }]}
        contentStyle={styles.docBtnContent}
        textColor={isDark ? '#CBD5E1' : colors.primary}
      >
        Form 16 & Tax Documents
      </Button>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  center: { paddingVertical: 28, alignItems: 'center', gap: 10 },
  loadingText: { color: colors.textMuted, fontSize: 13, fontWeight: '600' },

  heroCard: { padding: 18, borderRadius: 22, gap: 16, borderWidth: 1, borderColor: '#E2E8F0' },
  heroTop: { flexDirection: 'row', alignItems: 'flex-start', gap: 14 },
  heroIcon: { width: 52, height: 52, borderRadius: 16, backgroundColor: '#EFF6FF', alignItems: 'center', justifyContent: 'center' },
  heroEyebrow: { color: colors.primary, fontSize: 11, fontWeight: '800', letterSpacing: 0.8 },
  heroTitle: { color: colors.navy, fontSize: 22, fontWeight: '900', marginTop: 4, letterSpacing: -0.4 },
  heroSub: { color: colors.textSecondary, fontSize: 12, marginTop: 6, lineHeight: 18, fontWeight: '500' },

  netPayPanel: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 18,
    padding: 16,
    gap: 6,
  },
  netPayTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10, flexWrap: 'wrap' },
  netPayLabel: { color: colors.textSecondary, fontSize: 12, fontWeight: '700' },
  ctcBadge: { backgroundColor: '#EFF6FF', borderWidth: 1, borderColor: '#BFDBFE', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999 },
  ctcBadgeText: { color: colors.primary, fontSize: 10, fontWeight: '800' },
  netPay: { fontWeight: '900', color: colors.navy, fontSize: 34, letterSpacing: -0.8, marginTop: 4 },
  netPayHint: { color: colors.textMuted, fontSize: 11, fontWeight: '600' },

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
    gap: 4,
  },
  summaryLabel: { color: colors.textMuted, fontSize: 10, fontWeight: '700' },
  summaryVal: { color: colors.navy, fontSize: 13, fontWeight: '900' },

  card: { gap: 14, borderRadius: 22, padding: 18, borderWidth: 1, borderColor: '#E2E8F0' },
  sectionHead: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  sectionIcon: { width: 38, height: 38, borderRadius: 12, backgroundColor: '#EFF6FF', alignItems: 'center', justifyContent: 'center' },
  sectionTitle: { fontWeight: '900', color: colors.navy, fontSize: 16 },
  sectionSub: { color: colors.textSecondary, fontSize: 12, marginTop: 4, lineHeight: 18 },

  totalsRow: { flexDirection: 'row', gap: 10 },
  totalPill: { flex: 1, borderWidth: 1, borderRadius: 14, paddingVertical: 10, paddingHorizontal: 12, gap: 3 },
  totalPillLabel: { fontSize: 10, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 0.3 },
  totalPillValue: { fontSize: 15, fontWeight: '900' },

  breakdownList: { borderRadius: 14, overflow: 'hidden' },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12, gap: 12 },
  rowLeft: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 },
  rowIcon: { width: 28, height: 28, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  label: { color: colors.text, fontWeight: '700', fontSize: 13, flex: 1 },
  value: { fontWeight: '800', fontSize: 13 },

  netRatioLabel: { color: colors.textMuted, fontSize: 11, fontWeight: '700' },
  ratioWrap: { gap: 10 },
  ratioTrack: { flexDirection: 'row', height: 10, borderRadius: 5, overflow: 'hidden', backgroundColor: '#E2E8F0' },
  ratioLegend: { flexDirection: 'row', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  legendDot: { width: 8, height: 8, borderRadius: 4 },
  legendText: { fontSize: 12, fontWeight: '700' },

  docBtn: { borderRadius: 14, borderColor: '#CBD5E1' },
  docBtnContent: { height: 48 },
});
