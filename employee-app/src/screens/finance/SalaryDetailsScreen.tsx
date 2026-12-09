import React, { useEffect, useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { ActivityIndicator, Chip, Divider, Text } from 'react-native-paper';
import { Card, ScreenShell } from '../../components/AppUI';
import { colors } from '../../theme/tokens';

const API_BASE =
  Platform.OS === 'web' ? 'http://localhost:5000/api/v1' : 'http://192.168.1.8:5000/api/v1';

export default function SalaryDetailsScreen({ onBack }: { onBack?: () => void }) {
  const empCode = (globalThis as any).__emsEmployeeCode || 'EMP001';
  const [salary, setSalary] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetch(`${API_BASE}/payroll`)
      .then((r) => r.json())
      .then((data) => {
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
