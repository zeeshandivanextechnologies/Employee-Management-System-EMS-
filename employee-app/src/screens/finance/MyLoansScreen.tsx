import React, { useEffect, useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { ActivityIndicator, Button, Chip, Text, TextInput } from 'react-native-paper';
import { Card, ScreenShell } from '../../components/AppUI';
import { colors, radius } from '../../theme/tokens';
import { apiClient, getEmployeeCode } from '../../config/api';

export default function MyLoansScreen({ onBack }: { onBack?: () => void }) {
  const empCode = getEmployeeCode();
  const [advances, setAdvances] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [amount, setAmount] = useState('');
  const [installments, setInstallments] = useState('3');
  const [reason, setReason] = useState('');

  const loadAdvances = () => {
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
    }
  };

  return (
    <ScreenShell title="Loans & Advances" subtitle="Apply for advance & track repayment" onBack={onBack}>
      <Card style={styles.card}>
        <Text variant="titleSmall" style={styles.title}>
          Apply for Salary Advance
        </Text>
        <TextInput mode="outlined" dense label="Amount (INR)" keyboardType="numeric" value={amount} onChangeText={setAmount} style={styles.input} />
        <TextInput mode="outlined" dense label="Installments (Months)" keyboardType="numeric" value={installments} onChangeText={setInstallments} style={styles.input} />
        <TextInput mode="outlined" dense label="Reason" value={reason} onChangeText={setReason} style={styles.input} />
        <Button mode="contained" onPress={handleApply} disabled={!amount}>
          Submit Request
        </Button>
      </Card>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : advances.length === 0 ? (
        <Card style={styles.card}>
          <Text style={styles.muted}>No loan or advance requests found.</Text>
        </Card>
      ) : (
        advances.map((a, i) => (
          <Card key={a.id || i} style={styles.card}>
            <View style={styles.row}>
              <Text variant="titleSmall" style={styles.title}>
                ₹{Number(a.requestedAmount || 0).toLocaleString('en-IN')}
              </Text>
              <Chip compact style={styles.chip}>{a.status || 'Pending'}</Chip>
            </View>
            <Text style={styles.muted}>
              Outstanding: ₹{Number(a.outstandingBalance || 0).toLocaleString('en-IN')}
            </Text>
          </Card>
        ))
      )}
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  center: { paddingVertical: 32, alignItems: 'center' },
  card: { marginBottom: 12, borderRadius: radius.lg, padding: 16 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  title: { color: colors.text, fontWeight: '700' },
  chip: { backgroundColor: '#EFF6FF' },
  input: { marginVertical: 6, backgroundColor: '#FFFFFF' },
  muted: { color: colors.textMuted },
});
