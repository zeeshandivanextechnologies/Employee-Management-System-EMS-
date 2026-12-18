import React, { useEffect, useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, Button, Chip, SegmentedButtons, Text } from 'react-native-paper';
import { Card, ScreenShell } from '../../components/AppUI';
import { colors, radius } from '../../theme/tokens';
import { useDarkOverrides } from '../../theme/darkStyles';
import { apiClient, getEmployeeCode } from '../../config/api';

export default function ExpenseClaimsScreen({
  onBack,
  onNavigate,
}: {
  onBack?: () => void;
  onNavigate?: (s: string) => void;
}) {
  const empCode = getEmployeeCode();
  const dk = useDarkOverrides();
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
      .catch(() => { })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [empCode]);

  const totalAmount = claims.reduce((sum, c) => sum + (Number(c?.amount) || 0), 0);
  const pendingCount = claims.filter((c) => String(c?.status || '').toLowerCase() === 'pending').length;
  const approvedCount = claims.filter((c) => ['approved', 'paid'].includes(String(c?.status || '').toLowerCase())).length;

  return (
    <ScreenShell title="Expense Claims" subtitle="Reimbursements & bill status" onBack={onBack}>
      <View style={[styles.heroPanel, dk.soft && { backgroundColor: '#0F172A', borderColor: '#1E293B' }]}>
        <View style={styles.heroTop}>
          <View style={[styles.heroIcon, dk.soft && { backgroundColor: '#1E3A8A' }]}>
            <Ionicons name="receipt-outline" size={22} color={dk.primary ? '#93C5FD' : colors.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.heroEyebrow, dk.primary]}>EXPENSES</Text>
            <Text style={[styles.heroTitle, dk.text]}>Your claims</Text>
            <Text style={[styles.heroSub, dk.muted]}>Submit bills and track reimbursement status.</Text>
          </View>
        </View>
        <View style={styles.summaryRow}>
          <View style={[styles.summaryTile, dk.soft && { backgroundColor: '#111C30', borderColor: '#24324A' }]}>
            <Text style={[styles.summaryVal, dk.text]}>{claims.length}</Text>
            <Text style={[styles.summaryLabel, dk.muted]}>Total</Text>
          </View>
          <View style={[styles.summaryTile, dk.soft && { backgroundColor: '#111C30', borderColor: '#24324A' }]}>
            <Text style={[styles.summaryVal, { color: dk.warning ? '#FCD34D' : colors.warning }]}>{pendingCount}</Text>
            <Text style={[styles.summaryLabel, dk.muted]}>Pending</Text>
          </View>
          <View style={[styles.summaryTile, dk.soft && { backgroundColor: '#111C30', borderColor: '#24324A' }]}>
            <Text style={[styles.summaryVal, { color: dk.success ? '#6EE7B7' : colors.success }]}>{approvedCount}</Text>
            <Text style={[styles.summaryLabel, dk.muted]}>Approved</Text>
          </View>
        </View>
        <View style={[styles.totalBar, dk.soft && { backgroundColor: '#111C30', borderColor: '#24324A' }]}>
          <View style={styles.totalLeft}>
            <Ionicons name="wallet-outline" size={16} color={dk.primary ? '#93C5FD' : colors.primary} />
            <Text style={[styles.totalLabel, dk.muted]}>Total claimed amount</Text>
          </View>
          <Text style={[styles.totalValue, dk.text]}>₹{totalAmount}</Text>
        </View>
      </View>

      <Button
        mode="contained"
        icon="plus"
        onPress={() => onNavigate?.('Expense Submission')}
        style={styles.btn}
        contentStyle={styles.btnContent}
        labelStyle={styles.btnLabel}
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
          <ActivityIndicator size="small" color={dk.primary ? '#93C5FD' : colors.primary} />
          <Text style={[styles.mutedText, dk.muted]}>Loading claims...</Text>
        </View>
      ) : filteredClaims.length === 0 ? (
        <Card style={styles.emptyCard}>
          <View style={[styles.emptyIcon, dk.soft && { backgroundColor: '#1E3A8A' }]}>
            <Ionicons name="receipt-outline" size={24} color={dk.primary ? '#93C5FD' : colors.primary} />
          </View>
          <Text variant="titleSmall" style={[styles.emptyTitle, dk.text]}>
            No expense claims yet
          </Text>
          <Text style={[styles.mutedText, dk.muted]}>Your submitted reimbursement claims will appear here.</Text>
        </Card>
      ) : (
        filteredClaims.map((c) => {
          const isOk = c.status === 'Approved' || c.status === 'Paid';
          const isRej = c.status === 'Rejected' || c.status === 'Cancelled';
          return (
            <Card key={c.id} style={styles.card}>
              <View style={styles.row}>
                <View style={styles.cardLead}>
                  <View style={[styles.iconBox, dk.soft && { backgroundColor: '#1E3A8A' }]}>
                    <Ionicons name="receipt-outline" size={18} color={dk.primary ? '#93C5FD' : colors.primary} />
                  </View>
                  <Chip compact style={[styles.catChip, dk.soft]} textStyle={[styles.catText, dk.primary]}>
                    {c.category}
                  </Chip>
                </View>
                <Chip
                  compact
                  style={{
                    backgroundColor: dk.soft
                      ? isOk ? '#064E3B' : isRej ? '#3A1215' : '#3A2505'
                      : isOk
                        ? colors.successLight
                        : isRej
                          ? colors.dangerLight
                          : colors.warningLight,
                    borderRadius: 999,
                  }}
                  textStyle={{
                    fontSize: 11,
                    fontWeight: '700',
                    color: dk.soft
                      ? isOk ? '#6EE7B7' : isRej ? '#FCA5A5' : '#FCD34D'
                      : isOk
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
                <View style={{ flex: 1 }}>
                  <Text variant="titleSmall" style={[styles.title, dk.text]}>
                    {c.title}
                  </Text>
                  {c.date || c.createdAt || c.expenseDate ? (
                    <View style={styles.dateRow}>
                      <Ionicons name="calendar-outline" size={12} color={dk.muted ? '#94A3B8' : colors.textMuted} />
                      <Text style={[styles.dateText, dk.muted]}>
                        {String(c.date || c.createdAt || c.expenseDate).slice(0, 10)}
                      </Text>
                    </View>
                  ) : null}
                </View>
                <Text variant="titleMedium" style={[styles.amount, dk.primary]}>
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
  heroPanel: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 22,
    padding: 16,
    gap: 14,
    marginBottom: 12,
  },
  heroTop: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  heroIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroEyebrow: { color: colors.primary, fontSize: 10, fontWeight: '800', letterSpacing: 1 },
  heroTitle: { color: colors.navy, fontSize: 18, fontWeight: '900', marginTop: 3, letterSpacing: -0.2 },
  heroSub: { color: colors.textSecondary, fontSize: 12, marginTop: 4, lineHeight: 17 },
  summaryRow: { flexDirection: 'row', gap: 9 },
  summaryTile: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    paddingVertical: 10,
    gap: 2,
  },
  summaryVal: { color: colors.navy, fontSize: 16, fontWeight: '900' },
  summaryLabel: { color: colors.textMuted, fontSize: 10, fontWeight: '700' },
  totalBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 11,
  },
  totalLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  totalLabel: { color: colors.textMuted, fontSize: 12, fontWeight: '700' },
  totalValue: { color: colors.navy, fontSize: 16, fontWeight: '900' },

  btn: { borderRadius: 14, marginBottom: 4 },
  btnContent: { height: 48 },
  btnLabel: { fontWeight: '800' },
  center: { paddingVertical: 28, alignItems: 'center', gap: 10 },
  mutedText: { color: colors.textMuted, textAlign: 'center' },
  emptyCard: { alignItems: 'center', paddingVertical: 26, gap: 6, borderRadius: 18 },
  emptyIcon: { width: 46, height: 46, borderRadius: 14, backgroundColor: colors.primaryLight, alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  emptyTitle: { color: colors.navy, fontWeight: '800' },

  card: { gap: 10, borderRadius: 18, padding: 14 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  cardLead: { flexDirection: 'row', alignItems: 'center', gap: 9, flex: 1 },
  iconBox: { width: 34, height: 34, borderRadius: 10, backgroundColor: colors.primaryLight, alignItems: 'center', justifyContent: 'center' },
  catChip: { backgroundColor: colors.primaryLight, borderRadius: 999 },
  catText: { fontSize: 11, fontWeight: '700', color: colors.primary },
  title: { fontWeight: '800', color: colors.navy, flex: 1 },
  amount: { fontWeight: '900', color: colors.primary },
  dateRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 4 },
  dateText: { color: colors.textMuted, fontSize: 11, fontWeight: '600' },
});
