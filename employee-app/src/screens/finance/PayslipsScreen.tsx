import React, { useEffect, useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { ActivityIndicator, Button, Chip, Text } from 'react-native-paper';
import { Card, ScreenShell } from '../../components/AppUI';
import { colors, radius } from '../../theme/tokens';

const API_BASE =
  Platform.OS === 'web' ? 'http://localhost:5000/api/v1' : 'http://192.168.1.8:5000/api/v1';

export default function PayslipsScreen({ onBack }: { onBack?: () => void }) {
  const empCode = (globalThis as any).__emsEmployeeCode || 'EMP001';
  const [payslips, setPayslips] = useState<any[]>([]);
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

  return (
    <ScreenShell title="Salary Slips" subtitle="Monthly payslips & Form 16" onBack={onBack}>
      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="small" color={colors.primary} />
        </View>
      ) : payslips.length === 0 ? (
        <Card style={styles.emptyCard}>
          <Text variant="titleSmall" style={styles.month}>
            No payslips generated yet
          </Text>
        </Card>
      ) : (
        payslips.map((p, idx) => {
          const month = p.salaryMonth || p.month || 'Monthly Payslip';
          const net = p.netSalary ?? p.netPay ?? 0;
          const status = p.status || 'Paid';
          return (
            <Card key={p.id || idx} style={styles.card}>
              <View style={styles.row}>
                <View>
                  <Text variant="titleMedium" style={styles.month}>
                    {month}
                  </Text>
                  <Text variant="bodySmall" style={styles.net}>
                    Net Pay: ₹{Number(net).toLocaleString()}
                  </Text>
                </View>
                <Chip compact style={styles.chip} textStyle={styles.chipText}>
                  {status}
                </Chip>
              </View>
              <Button mode="outlined" icon="download" style={styles.btn}>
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
  center: { paddingVertical: 28, alignItems: 'center' },
  emptyCard: { alignItems: 'center', paddingVertical: 22 },
  card: { gap: 10 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  month: { fontWeight: '800', color: colors.navy },
  net: { color: colors.textSecondary, fontWeight: '600', marginTop: 2 },
  chip: { backgroundColor: colors.successLight },
  chipText: { fontSize: 11, fontWeight: '700', color: colors.success },
  btn: { borderRadius: radius.md },
});
