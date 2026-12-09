import React, { useEffect, useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { ActivityIndicator, Button, Chip, Text } from 'react-native-paper';
import { Card, ScreenShell } from '../../components/AppUI';
import { colors, radius } from '../../theme/tokens';

const API_BASE =
  Platform.OS === 'web' ? 'http://localhost:5000/api/v1' : 'http://192.168.1.8:5000/api/v1';

export default function ExpenseClaimsScreen({
  onBack,
  onNavigate,
}: {
  onBack?: () => void;
  onNavigate?: (s: string) => void;
}) {
  const empCode = (globalThis as any).__emsEmployeeCode || 'EMP001';
  const [claims, setClaims] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetch(`${API_BASE}/operations/expenses?employeeCode=${encodeURIComponent(empCode)}`)
      .then((r) => r.json())
      .then((data) => {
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

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="small" color={colors.primary} />
        </View>
      ) : claims.length === 0 ? (
        <Card style={styles.emptyCard}>
          <Text variant="titleSmall" style={styles.title}>
            No expense claims yet
          </Text>
        </Card>
      ) : (
        claims.map((c) => {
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
