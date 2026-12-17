import React, { useEffect, useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { ActivityIndicator, Button, Chip, Divider, Text } from 'react-native-paper';
import { Card, ScreenShell } from '../../components/AppUI';
import { colors } from '../../theme/tokens';
import { apiClient, getEmployeeCode } from '../../config/api';

export default function SalaryDetailsScreen({
  onBack,
  onNavigate,
}: {
  onBack?: () => void;
  onNavigate?: (s: string) => void;
}) {
  const empCode = getEmployeeCode();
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
    { label: 'Basic Salary', value: `₹${Number(salary?.basicSalary || 0).toLocaleString()}`, type: 'earning' },
    { label: 'HRA', value: `₹${Number(salary?.hra || 0).toLocaleString()}`, type: 'earning' },
    { label: 'Conveyance Allowance', value: `₹${Number(salary?.conveyanceAllowance || 0).toLocaleString()}`, type: 'earning' },
    { label: 'Medical Allowance', value: `₹${Number(salary?.medicalAllowance || 0).toLocaleString()}`, type: 'earning' },
    { label: 'Special Allowance', value: `₹${Number(salary?.specialAllowance || 0).toLocaleString()}`, type: 'earning' },
    { label: 'Provident Fund (PF)', value: `-₹${Number(salary?.pf || 0).toLocaleString()}`, type: 'deduction' },
    { label: 'Professional Tax', value: `-₹${Number(salary?.professionalTax || 0).toLocaleString()}`, type: 'deduction' },
    { label: 'TDS / Income Tax', value: `-₹${Number(salary?.tds || 0).toLocaleString()}`, type: 'deduction' },
  ];

  return (
    <ScreenShell title="My Salary" subtitle="Monthly structure & CTC breakdown" onBack={onBack}>
      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="small" color={colors.primary} />
        </View>
      ) : (
        <>
          <Card style={styles.heroCard}>
            <Chip compact style={styles.chip} textStyle={styles.chipText}>
              Annual CTC: ₹{annualCtc.toLocaleString()}
            </Chip>
            <Text variant="displaySmall" style={styles.netPay}>
              ₹{netPay.toLocaleString()}
            </Text>
            <Text variant="bodySmall" style={styles.meta}>
              Net Monthly In-Hand Salary
            </Text>
          </Card>

          <Card style={styles.card}>
            <Text variant="titleSmall" style={styles.section}>
              Earnings &amp; Deductions
            </Text>
            {breakdown.map((item, idx) => (
              <View key={item.label}>
                <View style={styles.row}>
                  <Text variant="bodyMedium" style={styles.label}>
                    {item.label}
                  </Text>
                  <Text
                    variant="titleSmall"
                    style={{
                      fontWeight: '800',
                      color: item.type === 'deduction' ? colors.danger : colors.success,
                    }}
                  >
                    {item.value}
                  </Text>
                </View>
                {idx < breakdown.length - 1 ? <Divider /> : null}
              </View>
            ))}
          </Card>
        </>
      )}
      {salary ? (
        <Card style={{ padding: 14, gap: 8 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text variant="labelMedium" style={{ fontWeight: '700', color: colors.navy }}>
              Earnings vs Deductions
            </Text>
            <Text variant="labelSmall" style={{ color: colors.textMuted, fontWeight: '600' }}>
              Net Ratio
            </Text>
          </View>
          {(() => {
            const gross = Number(salary.grossSalary || salary.gross_salary || salary.basicSalary || 0);
            const ded = Number(salary.totalDeductions || salary.deductions || 0);
            const total = Math.max(1, gross + ded);
            const earnPct = Math.round((gross / total) * 100);
            const dedPct = 100 - earnPct;
            return (
              <>
                <View style={{ flexDirection: 'row', height: 10, borderRadius: 5, overflow: 'hidden', backgroundColor: '#E2E8F0' }}>
                  <View style={{ width: `${earnPct}%`, backgroundColor: colors.success }} />
                  <View style={{ width: `${dedPct}%`, backgroundColor: colors.danger }} />
                </View>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                  <Text variant="labelSmall" style={{ color: colors.success, fontWeight: '700' }}>
                    Earnings: {earnPct}%
                  </Text>
                  <Text variant="labelSmall" style={{ color: colors.danger, fontWeight: '700' }}>
                    Deductions: {dedPct}%
                  </Text>
                </View>
              </>
            );
          })()}
        </Card>
      ) : null}

      <Button mode="outlined" icon="file-document-outline" onPress={() => onNavigate?.('My Documents')} style={{ borderRadius: 10 }}>
        Form 16 & Tax Documents
      </Button>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  center: { paddingVertical: 28, alignItems: 'center' },
  heroCard: { alignItems: 'center', paddingVertical: 22, gap: 6, backgroundColor: colors.primaryLight },
  chip: { backgroundColor: colors.surface },
  chipText: { fontSize: 11, fontWeight: '700', color: colors.primary },
  netPay: { fontWeight: '900', color: colors.navy, marginTop: 4 },
  meta: { color: colors.textSecondary, fontWeight: '600' },
  card: { gap: 6 },
  section: { fontWeight: '800', color: colors.navy, marginBottom: 4 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 10 },
  label: { color: colors.text, fontWeight: '600' },
});
