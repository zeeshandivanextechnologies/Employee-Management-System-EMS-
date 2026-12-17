import React, { useEffect, useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { ActivityIndicator, Button, Chip, SegmentedButtons, Text } from 'react-native-paper';
import { Card, ScreenShell } from '../../components/AppUI';
import { colors, radius } from '../../theme/tokens';
import { apiClient, getEmployeeCode } from '../../config/api';

export default function ExpenseClaimsScreen({
  onBack,
  onNavigate,
}: {
  onBack?: () => void;
  onNavigate?: (s: string) => void;
}) {
  const empCode = getEmployeeCode();
  const [claims, setClaims] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('All');

  const filteredClaims = claims.filter(
    (c) => statusFilter === 'All' || String(c.status || 'Pending').toLowerCase() === statusFilter.toLowerCase()
  );

  useEffect(() => {
    let active = true;
    apiClient
      .get(`/operations/expenses?employeeCode=${encodeURIComponent(empCode)}`)
      .then((res) => {
        const data = res.data;
        if (active && data?.success) {
          setClaims(data.data || []);
        }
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
    <ScreenShell title="Expense Claims" subtitle="Reimbursements & bill status" onBack={onBack}>
      <Button
        mode="contained"
        icon="plus"
        onPress={() => onNavigate?.('Expense Submission')}
        style={styles.btn}
        contentStyle={styles.btnContent}
      >
        Submit Expense Claim
      </Button>

      <SegmentedButtons
        value={statusFilter}
        onValueChange={setStatusFilter}
        density="small"
        buttons={[
          { value: 'All', label: 'All' },
          { value: 'Pending', label: 'Pending' },
          { value: 'Approved', label: 'Approved' },
          { value: 'Rejected', label: 'Rejected' },
        ]}
      />
      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="small" color={colors.primary} />
        </View>
      ) : filteredClaims.length === 0 ? (
        <Card style={styles.emptyCard}>
          <Text variant="titleSmall" style={styles.title}>
            No expense claims yet
          </Text>
        </Card>
      ) : (
        filteredClaims.map((c) => {
          const isOk = c.status === 'Approved' || c.status === 'Paid';
          const isRej = c.status === 'Rejected' || c.status === 'Cancelled';
          return (
            <Card key={c.id} style={styles.card}>
              <View style={styles.row}>
                <Chip compact style={styles.catChip} textStyle={styles.catText}>
                  {c.category}
                </Chip>
                <Chip
                  compact
                  style={{
                    backgroundColor: isOk
                      ? colors.successLight
                      : isRej
                      ? colors.dangerLight
                      : colors.warningLight,
                  }}
                  textStyle={{
                    fontSize: 11,
                    fontWeight: '700',
                    color: isOk
                      ? colors.success
                      : isRej
                      ? colors.danger
                      : colors.warning,
                  }}
                >
                  {c.status}
                </Chip>
              </View>
              <View style={styles.row}>
                <Text variant="titleSmall" style={styles.title}>
                  {c.title}
                </Text>
                <Text variant="titleMedium" style={styles.amount}>
                  ₹{c.amount}
                </Text>
              </View>
            </Card>
          );
        })
      )}
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  btn: { borderRadius: radius.md },
  btnContent: { height: 48 },
  center: { paddingVertical: 28, alignItems: 'center' },
  emptyCard: { alignItems: 'center', paddingVertical: 22 },
  card: { gap: 8 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  catChip: { backgroundColor: colors.primaryLight },
  catText: { fontSize: 11, fontWeight: '700', color: colors.primary },
  title: { fontWeight: '800', color: colors.navy, flex: 1 },
  amount: { fontWeight: '900', color: colors.primary },
});
