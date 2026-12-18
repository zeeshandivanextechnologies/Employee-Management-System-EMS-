import React, { useCallback, useEffect, useState } from 'react';
import { Modal, Platform, ScrollView, Share, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, Button, Chip, SegmentedButtons, Text, TextInput } from 'react-native-paper';
import { Card, ScreenShell } from '../../components/AppUI';
import { colors, radius } from '../../theme/tokens';
import { apiClient, getEmployeeCode } from '../../config/api';

const fmtMoney = (v: any) =>
  `₹${Number(v || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export default function DigitalWalletScreen({
  onBack,
}: {
  onBack?: () => void;
  onNavigate?: (screen: string) => void;
}) {
  const empCode = getEmployeeCode();
  const [tab, setTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<any>(null);

  const [claimModal, setClaimModal] = useState(false);
  const [category, setCategory] = useState('Travel');
  const [amount, setAmount] = useState('');
  const [paymentMode, setPaymentMode] = useState('UPI');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadWallet = useCallback(() => {
    setLoading(true);
    apiClient
      .get(`/wallet/overview?employeeId=${encodeURIComponent(empCode)}`)
      .then((r) => {
        const json = r.data;
        if (json?.success && json?.data) {
          setData(json.data);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [empCode]);

  useEffect(() => {
    loadWallet();
  }, [loadWallet]);

  const handleSubmitClaim = async () => {
    if (!amount || Number(amount) <= 0 || !description.trim()) return;
    setSubmitting(true);
    try {
      const res = await apiClient.post('/wallet/claims', {
        employeeId: empCode,
        category,
        amount: Number(amount),
        paymentMode,
        description: description.trim(),
        status: 'Submitted',
      });
      const json = res.data;
      if (json?.success) {
        setClaimModal(false);
        setAmount('');
        setDescription('');
        loadWallet();
      }
    } catch {
      // ignore
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancelClaim = async (id: number) => {
    try {
      const res = await apiClient.patch(`/wallet/claims/${id}/cancel`);
      if (res.data?.success) loadWallet();
    } catch {}
  };

  const handleExportStatement = async () => {
    const header = 'Date,Type,Description,Credit,Debit,ClosingBalance';
    const lines = transactions.map((tx) =>
      [
        String(tx.created_at || '').slice(0, 10),
        tx.transaction_type,
        `"${tx.description || ''}"`,
        tx.credit_amount || 0,
        tx.debit_amount || 0,
        tx.closing_balance || 0,
      ].join(',')
    );
    const csv = [header, ...lines].join('\n');
    try {
      if (Platform.OS === 'web' && typeof document !== 'undefined') {
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `wallet-statement-${empCode}.csv`;
        a.click();
        URL.revokeObjectURL(url);
      } else {
        await Share.share({ message: csv });
      }
    } catch {}
  };

  const wallet = data?.wallet || {};
  const allowances: any[] = data?.allowances || [];
  const claims: any[] = data?.claims || [];
  const transactions: any[] = data?.transactions || [];
  const incentives: any[] = data?.incentives || [];

  return (
    <ScreenShell title="My Digital Wallet" subtitle={`Employee Wallet • ${empCode}`} onBack={onBack}>
      <Card style={styles.heroCard}>
        <View style={styles.rowBetween}>
          <Text variant="labelMedium" style={styles.heroLabel}>
            AVAILABLE WALLET BALANCE
          </Text>
          <Chip compact style={styles.heroChip} textStyle={{ color: '#fff', fontSize: 11, fontWeight: '700' }}>
            {empCode}
          </Chip>
        </View>
        <Text variant="headlineMedium" style={styles.heroBalance}>
          {fmtMoney(wallet.available_balance)}
        </Text>
        <View style={styles.heroStats}>
          <View style={styles.heroStat}>
            <Text variant="labelSmall" style={styles.heroLabel}>
              Total Credits
            </Text>
            <Text variant="titleSmall" style={styles.heroStatVal}>
              {fmtMoney(wallet.total_credits)}
            </Text>
          </View>
          <View style={styles.heroStat}>
            <Text variant="labelSmall" style={styles.heroLabel}>
              Total Debits
            </Text>
            <Text variant="titleSmall" style={styles.heroStatVal}>
              {fmtMoney(wallet.total_debits)}
            </Text>
          </View>
          <View style={styles.heroStat}>
            <Text variant="labelSmall" style={styles.heroLabel}>
              Pending Claims
            </Text>
            <Text variant="titleSmall" style={styles.heroStatVal}>
              {wallet.pendingClaims || 0}
            </Text>
          </View>
        </View>
        <View style={styles.heroActions}>
          <Button
            mode="contained"
            icon="plus"
            buttonColor="#fff"
            textColor={colors.navy}
            style={{ flex: 1, borderRadius: radius.md }}
            onPress={() => setClaimModal(true)}
          >
            Add Expense Claim
          </Button>
          <Button
            mode="outlined"
            textColor="#fff"
            style={{ flex: 1, borderRadius: radius.md, borderColor: 'rgba(255,255,255,0.4)' }}
            onPress={() => setTab('history')}
          >
            Transactions
          </Button>
        </View>
      </Card>

      <SegmentedButtons
        value={tab}
        onValueChange={setTab}
        buttons={[
          { value: 'overview', label: 'Overview' },
          { value: 'allowances', label: 'Allowances' },
          { value: 'claims', label: 'Claims' },
          { value: 'history', label: 'History' },
        ]}
      />

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : tab === 'overview' ? (
        <>
          <Text variant="titleSmall" style={styles.sectionTitle}>
            Recent Transactions
          </Text>
          {transactions.length === 0 ? (
            <Card style={styles.card}>
              <Text style={styles.muted}>No wallet transactions recorded yet.</Text>
            </Card>
          ) : (
            transactions.slice(0, 5).map((tx) => {
              const isCredit = Number(tx.credit_amount) > 0;
              return (
                <Card key={tx.id} style={styles.card}>
                  <View style={styles.rowBetween}>
                    <View
                      style={{
                        width: 40,
                        height: 40,
                        borderRadius: 12,
                        backgroundColor: isCredit ? '#DCFCE7' : '#FEE2E2',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Text style={{ fontSize: 16, fontWeight: '900', color: isCredit ? '#059669' : '#DC2626' }}>
                        {isCredit ? '↓' : '↑'}
                      </Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text variant="titleSmall" style={styles.title}>
                        {tx.description}
                      </Text>
                      <Text variant="bodySmall" style={styles.muted}>
                        {tx.transaction_type} · {String(tx.created_at || '').slice(0, 10)}
                      </Text>
                    </View>
                    <Text
                      variant="titleSmall"
                      style={{ fontWeight: '800', color: isCredit ? colors.success : colors.danger }}
                    >
                      {isCredit ? `+${fmtMoney(tx.credit_amount)}` : `-${fmtMoney(tx.debit_amount)}`}
                    </Text>
                  </View>
                </Card>
              );
            })
          )}

          {incentives.length > 0 ? (
            <>
              <Text variant="titleSmall" style={styles.sectionTitle}>
                Incentives & Rewards
              </Text>
              {incentives.map((inc) => (
                <Card key={inc.id} style={styles.card}>
                  <View style={styles.rowBetween}>
                    <View style={{ flex: 1 }}>
                      <Text variant="titleSmall" style={styles.title}>
                        {inc.title}
                      </Text>
                      <Text variant="bodySmall" style={styles.muted}>
                        {inc.reason || inc.status} · {String(inc.awarded_date || '').slice(0, 10)}
                      </Text>
                    </View>
                    <Chip compact style={{ backgroundColor: colors.successLight }} textStyle={{ color: colors.success, fontWeight: '700' }}>
                      {fmtMoney(inc.amount)}
                    </Chip>
                  </View>
                </Card>
              ))}
            </>
          ) : null}
        </>
      ) : tab === 'allowances' ? (
        allowances.length === 0 ? (
          <Card style={styles.card}>
            <Text style={styles.muted}>No allowances allocated yet.</Text>
          </Card>
        ) : (
          allowances.map((a) => {
            const remaining = Math.max(0, Number(a.allocated_amount || 0) - Number(a.used_amount || 0));
            return (
              <Card key={a.id} style={styles.card}>
                <View style={styles.rowBetween}>
                  <Text variant="titleSmall" style={styles.title}>
                    {a.allowance_name}
                  </Text>
                  <Chip compact style={styles.chip}>
                    {a.status || 'Active'}
                  </Chip>
                </View>
                <Text variant="bodySmall" style={styles.muted}>
                  Allocated: {fmtMoney(a.allocated_amount)} • Used: {fmtMoney(a.used_amount)} • Remaining: {fmtMoney(remaining)}
                </Text>
                <Text variant="labelSmall" style={styles.muted}>
                  Validity: {a.validity_period || 'Monthly'}
                </Text>
              </Card>
            );
          })
        )
      ) : tab === 'claims' ? (
        claims.length === 0 ? (
          <Card style={styles.card}>
            <Text style={styles.muted}>No expense claims submitted yet.</Text>
          </Card>
        ) : (
          claims.map((c) => {
            const isApproved = c.status === 'Approved' || c.status === 'Paid';
            const isRejected = c.status === 'Rejected';
            return (
              <Card key={c.id} style={styles.card}>
                <View style={styles.rowBetween}>
                  <View style={{ flex: 1 }}>
                    <Text variant="titleSmall" style={styles.title}>
                      {c.category} ({c.claim_code})
                    </Text>
                    <Text variant="bodySmall" style={styles.muted}>
                      {c.description}
                    </Text>
                    <Text variant="labelSmall" style={styles.muted}>
                      {String(c.expense_date || '').slice(0, 10)} · {c.payment_mode}
                    </Text>
                  </View>
                  <View style={{ alignItems: 'flex-end', gap: 4 }}>
                    <Text variant="titleSmall" style={styles.title}>
                      {fmtMoney(c.amount)}
                    </Text>
                    <Chip
                      compact
                      style={{
                        backgroundColor: isApproved
                          ? colors.successLight
                          : isRejected
                          ? colors.dangerLight
                          : colors.warningLight,
                      }}
                      textStyle={{
                        fontSize: 11,
                        fontWeight: '700',
                        color: isApproved ? colors.success : isRejected ? colors.danger : colors.warning,
                      }}
                    >
                      {c.status}
                    </Chip>
                    {['Submitted', 'Pending', 'Draft'].includes(c.status) ? (
                      <Button compact mode="text" textColor={colors.danger} onPress={() => handleCancelClaim(c.id)}>
                        Cancel
                      </Button>
                    ) : null}
                  </View>
                </View>
              </Card>
            );
          })
        )
      ) : transactions.length === 0 ? (
        <Card style={styles.card}>
          <Text style={styles.muted}>No transactions found.</Text>
        </Card>
      ) : (
        <>
          <Button mode="outlined" compact icon="download-outline" onPress={handleExportStatement} style={{ alignSelf: 'flex-end', borderRadius: 10 }}>
            Export Statement CSV
          </Button>
          {transactions.map((tx) => {
          const isCredit = Number(tx.credit_amount) > 0;
          return (
            <Card key={tx.id} style={styles.card}>
              <View style={styles.rowBetween}>
                <View style={{ flex: 1 }}>
                  <Text variant="titleSmall" style={styles.title}>
                    {tx.description}
                  </Text>
                  <Text variant="bodySmall" style={styles.muted}>
                    {tx.transaction_type} · {String(tx.created_at || '').slice(0, 10)}
                  </Text>
                </View>
                <View style={{ alignItems: 'flex-end' }}>
                  <Text
                    variant="titleSmall"
                    style={{ fontWeight: '800', color: isCredit ? colors.success : colors.danger }}
                  >
                    {isCredit ? `+${fmtMoney(tx.credit_amount)}` : `-${fmtMoney(tx.debit_amount)}`}
                  </Text>
                  <Text variant="labelSmall" style={styles.muted}>
                    Bal: {fmtMoney(tx.closing_balance)}
                  </Text>
                </View>
              </View>
            </Card>
          );
        })}
        </>
      )}

      <Modal visible={claimModal} transparent animationType="slide" onRequestClose={() => setClaimModal(false)}>
        <View style={styles.modalBackdrop}>
          <ScrollView contentContainerStyle={styles.modalScroll}>
            <View style={styles.modalBox}>
              <Text variant="titleMedium" style={styles.title}>
                Submit Expense Claim
              </Text>
              <View style={styles.chipWrap}>
                {['Travel', 'Food', 'Internet', 'Other'].map((cat) => (
                  <TouchableOpacity
                    key={cat}
                    onPress={() => setCategory(cat)}
                    style={[styles.selectChip, category === cat && styles.selectChipActive]}
                  >
                    <Text style={{ color: category === cat ? colors.primary : colors.text, fontWeight: '600' }}>
                      {cat}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
              <TextInput
                label="Amount (₹)"
                mode="outlined"
                keyboardType="numeric"
                value={amount}
                onChangeText={setAmount}
              />
              <View style={styles.chipWrap}>
                {['UPI', 'Card', 'Cash'].map((pm) => (
                  <TouchableOpacity
                    key={pm}
                    onPress={() => setPaymentMode(pm)}
                    style={[styles.selectChip, paymentMode === pm && styles.selectChipActive]}
                  >
                    <Text style={{ color: paymentMode === pm ? colors.primary : colors.text, fontWeight: '600' }}>
                      {pm}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
              <TextInput
                label="Expense Description"
                mode="outlined"
                multiline
                numberOfLines={3}
                value={description}
                onChangeText={setDescription}
              />
              <View style={styles.rowBetween}>
                <Button mode="outlined" onPress={() => setClaimModal(false)}>
                  Cancel
                </Button>
                <Button
                  mode="contained"
                  loading={submitting}
                  disabled={submitting || !amount || Number(amount) <= 0 || !description.trim()}
                  onPress={handleSubmitClaim}
                >
                  Submit Claim
                </Button>
              </View>
            </View>
          </ScrollView>
        </View>
      </Modal>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  center: { paddingVertical: 40, alignItems: 'center' },
  heroCard: {
    backgroundColor: '#1E1B4B',
    borderRadius: 22,
    padding: 20,
    gap: 14,
    shadowColor: '#312E81',
    shadowOpacity: 0.28,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  heroLabel: { color: 'rgba(255,255,255,0.75)', fontWeight: '700', letterSpacing: 0.6 },
  heroChip: { backgroundColor: 'rgba(255,255,255,0.18)' },
  heroBalance: { color: '#fff', fontWeight: '900', letterSpacing: -0.5 },
  heroStats: { flexDirection: 'row', justifyContent: 'space-between', gap: 10 },
  heroStat: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.12)',
    padding: 12,
    borderRadius: 14,
    gap: 3,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
  },
  heroStatVal: { color: '#fff', fontWeight: '700' },
  heroActions: { flexDirection: 'row', gap: 10, marginTop: 4 },
  sectionTitle: { fontWeight: '700', color: colors.navy, marginTop: 4 },
  card: {
    borderRadius: 16,
    padding: 16,
    gap: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#0F172A',
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
  },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  title: { color: colors.text, fontWeight: '700' },
  chip: { backgroundColor: '#EFF6FF' },
  muted: { color: colors.textMuted },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'center', padding: 20 },
  modalScroll: { flexGrow: 1, justifyContent: 'center' },
  modalBox: { backgroundColor: '#fff', borderRadius: radius.lg, padding: 16, gap: 12 },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  selectChip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border },
  selectChipActive: { borderColor: colors.primary, backgroundColor: colors.primaryLight },
});
