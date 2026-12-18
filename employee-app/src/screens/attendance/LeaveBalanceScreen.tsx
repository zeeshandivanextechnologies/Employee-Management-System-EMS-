import React, { useEffect, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, Button, ProgressBar, Text } from 'react-native-paper';
import { Card, ScreenShell } from '../../components/AppUI';
import { colors, radius } from '../../theme/tokens';
import { useAppTheme } from '../../context/ThemeContext';
import { apiClient, getEmployeeCode } from '../../config/api';

const QUOTAS = [
  { type: 'Casual Leave', label: 'Casual Leave (CL)', total: 12, color: colors.primary },
  { type: 'Sick Leave', label: 'Sick Leave (SL)', total: 10, color: colors.warning },
  { type: 'Earned Leave', label: 'Earned Leave (EL)', total: 15, color: colors.success },
  { type: 'Work From Home', label: 'Work From Home (WFH)', total: 12, color: colors.purple },
  { type: 'Compensatory Off', label: 'Compensatory Off', total: 5, color: colors.accent },
];

const leaveMeta: Record<string, { icon: keyof typeof Ionicons.glyphMap; darkColor: string; soft: string; softDark: string }> = {
  'Casual Leave': { icon: 'sunny-outline', darkColor: '#93C5FD', soft: '#EFF6FF', softDark: '#172554' },
  'Sick Leave': { icon: 'medkit-outline', darkColor: '#FCD34D', soft: '#FFFBEB', softDark: '#3A2505' },
  'Earned Leave': { icon: 'briefcase-outline', darkColor: '#6EE7B7', soft: '#ECFDF5', softDark: '#052E2B' },
  'Work From Home': { icon: 'home-outline', darkColor: '#C4B5FD', soft: '#F5F3FF', softDark: '#2E1065' },
  'Compensatory Off': { icon: 'swap-horizontal-outline', darkColor: '#67E8F9', soft: '#ECFEFF', softDark: '#083344' },
};

export default function LeaveBalanceScreen({
  onBack,
  onNavigate,
}: {
  onBack?: () => void;
  onNavigate?: (s: string) => void;
}) {
  const empCode = getEmployeeCode();
  const { isDark } = useAppTheme();
  const [leaves, setLeaves] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    apiClient
      .get('/leaves')
      .then((res) => {
        const data = res.data;
        if (!active) return;
        const rows = Array.isArray(data?.data)
          ? data.data
          : Array.isArray(data?.leaves)
            ? data.leaves
            : [];
        const mine = rows.filter(
          (l: any) => !l.employeeId || l.employeeId === empCode
        );
        setLeaves(mine);
      })
      .catch(() => { })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [empCode]);

  const balances = useMemo(() => {
    return QUOTAS.map((q) => {
      const used = leaves
        .filter(
          (l) =>
            (l.leaveType || '').toLowerCase() === q.type.toLowerCase() &&
            l.status !== 'Rejected' &&
            l.status !== 'Cancelled'
        )
        .reduce((sum, l) => {
          const from = l.fromDate ? new Date(l.fromDate) : null;
          const to = l.toDate ? new Date(l.toDate) : null;
          if (from && to && !Number.isNaN(from.getTime()) && !Number.isNaN(to.getTime())) {
            const days = Math.max(
              1,
              Math.round((to.getTime() - from.getTime()) / (1000 * 60 * 60 * 24)) + 1
            );
            return sum + days;
          }
          return sum + 1;
        }, 0);
      return { ...q, used: Math.min(used, q.total) };
    });
  }, [leaves]);

  const totalRemaining = balances.reduce((s, b) => s + Math.max(0, b.total - b.used), 0);
  const totalQuota = balances.reduce((s, b) => s + b.total, 0);
  const totalUsed = balances.reduce((s, b) => s + b.used, 0);

  return (
    <ScreenShell title="Leave Balance" subtitle="Live annual quota & remaining days" onBack={onBack}>
      <Card style={{ ...styles.heroCard, ...(isDark ? { backgroundColor: '#0F172A', borderColor: '#1E293B' } : {}) }}>
        <View style={styles.heroTop}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.heroEyebrow, isDark && { color: '#93C5FD' }]}>LEAVE OVERVIEW</Text>
            <Text style={[styles.heroTitle, isDark && { color: '#F8FAFC' }]}>Your leave balance</Text>
            <Text style={[styles.heroSub, isDark && { color: '#94A3B8' }]}>
              Track available days across all leave types
            </Text>
          </View>
          <View style={[styles.heroIcon, isDark && { backgroundColor: '#172554' }]}>
            <Ionicons name="pie-chart-outline" size={22} color={isDark ? '#93C5FD' : colors.primary} />
          </View>
        </View>

        <View style={styles.summaryRow}>
          <View style={[styles.summaryItem, isDark && { backgroundColor: '#111C30', borderColor: '#24324A' }]}>
            <Text style={[styles.summaryValue, { color: isDark ? '#6EE7B7' : '#059669' }]}>{totalRemaining}</Text>
            <Text style={[styles.summaryLabel, isDark && { color: '#94A3B8' }]}>Remaining</Text>
          </View>
          <View style={[styles.summaryItem, isDark && { backgroundColor: '#111C30', borderColor: '#24324A' }]}>
            <Text style={[styles.summaryValue, { color: isDark ? '#FCD34D' : '#D97706' }]}>{totalUsed}</Text>
            <Text style={[styles.summaryLabel, isDark && { color: '#94A3B8' }]}>Used</Text>
          </View>
          <View style={[styles.summaryItem, isDark && { backgroundColor: '#111C30', borderColor: '#24324A' }]}>
            <Text style={[styles.summaryValue, { color: isDark ? '#93C5FD' : colors.primary }]}>{totalQuota}</Text>
            <Text style={[styles.summaryLabel, isDark && { color: '#94A3B8' }]}>Total Quota</Text>
          </View>
        </View>
      </Card>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="small" color={colors.primary} />
          <Text style={[styles.loadingText, isDark && { color: '#94A3B8' }]}>Loading leave balance...</Text>
        </View>
      ) : (
        balances.map((b) => {
          const remaining = Math.max(0, b.total - b.used);
          const meta = leaveMeta[b.type] || leaveMeta['Casual Leave'];
          const accent = isDark ? meta.darkColor : b.color;
          const progress = b.total > 0 ? b.used / b.total : 0;
          return (
            <Card key={b.type} style={{ ...styles.card, ...(isDark ? { backgroundColor: '#0F172A', borderColor: '#1E293B' } : {}) }}>
              <View style={styles.row}>
                <View style={styles.left}>
                  <View style={[styles.iconWrap, { backgroundColor: isDark ? meta.softDark : meta.soft }]}>
                    <Ionicons name={meta.icon} size={18} color={accent} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.type, isDark && { color: '#F1F5F9' }]}>{b.label}</Text>
                    <Text style={[styles.subMeta, isDark && { color: '#94A3B8' }]}>
                      Used {b.used} of {b.total} days
                    </Text>
                  </View>
                </View>
                <View style={styles.right}>
                  <Text style={[styles.rem, { color: accent }]}>{remaining}</Text>
                  <Text style={[styles.remLabel, isDark && { color: '#94A3B8' }]}>left</Text>
                </View>
              </View>

              <ProgressBar
                progress={progress}
                color={accent}
                style={[styles.progress, { backgroundColor: isDark ? '#1E293B' : '#EAF0F6' }]}
              />

              <View style={styles.footerRow}>
                <View style={[styles.pill, { backgroundColor: isDark ? '#111C30' : '#F8FAFC', borderColor: isDark ? '#24324A' : '#E2E8F0' }]}>
                  <Text style={[styles.pillText, isDark && { color: '#CBD5E1' }]}>Used: {b.used}</Text>
                </View>
                <View style={[styles.pill, { backgroundColor: isDark ? '#111C30' : '#F8FAFC', borderColor: isDark ? '#24324A' : '#E2E8F0' }]}>
                  <Text style={[styles.pillText, isDark && { color: '#CBD5E1' }]}>Quota: {b.total}</Text>
                </View>
                <Text style={[styles.percentText, { color: accent }]}>{Math.round(progress * 100)}% used</Text>
              </View>
            </Card>
          );
        })
      )}

      <Button
        mode="contained"
        icon="calendar-plus"
        onPress={() => onNavigate?.('Leave Application')}
        style={styles.btn}
        contentStyle={styles.btnContent}
        labelStyle={styles.btnLabel}
      >
        Apply for Leave
      </Button>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  heroCard: { padding: 18, borderRadius: 22, gap: 16 },
  heroTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 },
  heroEyebrow: { color: colors.primary, fontSize: 11, fontWeight: '800', letterSpacing: 0.8 },
  heroTitle: { color: colors.navy, fontSize: 22, fontWeight: '900', marginTop: 6, letterSpacing: -0.4 },
  heroSub: { color: colors.textSecondary, fontSize: 12, marginTop: 4, fontWeight: '600' },
  heroIcon: { width: 46, height: 46, borderRadius: 15, backgroundColor: '#EFF6FF', alignItems: 'center', justifyContent: 'center' },
  summaryRow: { flexDirection: 'row', gap: 10 },
  summaryItem: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 14,
    borderRadius: 16,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 4,
  },
  summaryValue: { fontSize: 22, fontWeight: '900' },
  summaryLabel: { color: colors.textSecondary, fontSize: 11, fontWeight: '700' },

  center: { paddingVertical: 28, alignItems: 'center', gap: 10 },
  loadingText: { color: colors.textSecondary, fontSize: 13, fontWeight: '600' },

  card: { gap: 12, borderRadius: 20, padding: 16 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 },
  left: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
  iconWrap: { width: 42, height: 42, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  type: { fontWeight: '800', color: colors.navy, fontSize: 14 },
  subMeta: { color: colors.textSecondary, fontWeight: '600', fontSize: 12, marginTop: 3 },
  right: { alignItems: 'flex-end' },
  rem: { fontWeight: '900', fontSize: 24, lineHeight: 28 },
  remLabel: { color: colors.textMuted, fontSize: 11, fontWeight: '700', marginTop: 1 },
  progress: { height: 8, borderRadius: radius.pill, backgroundColor: colors.surfaceAlt },
  footerRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  pill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  pillText: { color: colors.textSecondary, fontSize: 10, fontWeight: '700' },
  percentText: { marginLeft: 'auto', fontSize: 11, fontWeight: '800' },

  btn: { borderRadius: 14, marginTop: 4 },
  btnContent: { height: 50 },
  btnLabel: { fontSize: 14, fontWeight: '800' },
});
