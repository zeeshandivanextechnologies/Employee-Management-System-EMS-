import React, { useEffect, useMemo, useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { ActivityIndicator, Button, ProgressBar, Text } from 'react-native-paper';
import { Card, ScreenShell } from '../../components/AppUI';
import { colors, radius } from '../../theme/tokens';
import { useAppTheme } from '../../context/ThemeContext';
import { useDarkOverrides } from '../../theme/darkStyles';
import { apiClient, getEmployeeCode } from '../../config/api';

const QUOTAS = [
  { type: 'Casual Leave', label: 'Casual Leave (CL)', total: 12, color: colors.primary },
  { type: 'Sick Leave', label: 'Sick Leave (SL)', total: 10, color: colors.warning },
  { type: 'Earned Leave', label: 'Earned Leave (EL)', total: 15, color: colors.success },
  { type: 'Work From Home', label: 'Work From Home (WFH)', total: 12, color: colors.purple },
  { type: 'Compensatory Off', label: 'Compensatory Off', total: 5, color: colors.accent },
];

export default function LeaveBalanceScreen({
  onBack,
  onNavigate,
}: {
  onBack?: () => void;
  onNavigate?: (s: string) => void;
}) {
  const empCode = getEmployeeCode();
  const { isDark } = useAppTheme();
  const dk = useDarkOverrides();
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

  return (
    <ScreenShell title="Leave Balance" subtitle="Live annual quota & remaining days" onBack={onBack}>
      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="small" color={colors.primary} />
        </View>
      ) : (
        balances.map((b) => {
          const remaining = Math.max(0, b.total - b.used);
          const darkColor =
            b.type === 'Casual Leave' ? '#93C5FD'
              : b.type === 'Sick Leave' ? '#FCD34D'
                : b.type === 'Earned Leave' ? '#6EE7B7'
                  : b.type === 'Work From Home' ? '#C4B5FD'
                    : '#67E8F9';
          const accent = isDark ? darkColor : b.color;
          return (
            <Card key={b.type} style={styles.card}>
              <View style={styles.row}>
                <Text variant="titleSmall" style={[styles.type, dk.text]}>
                  {b.label}
                </Text>
                <Text variant="titleMedium" style={[styles.rem, { color: accent }]}>
                  {remaining} left
                </Text>
              </View>
              <ProgressBar
                progress={b.total > 0 ? b.used / b.total : 0}
                color={accent}
                style={[styles.progress, dk.track]}
              />
              <Text variant="bodySmall" style={[styles.meta, dk.muted]}>
                Used {b.used} of {b.total} days
              </Text>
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
      >
        Apply for Leave
      </Button>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  center: { paddingVertical: 28, alignItems: 'center' },
  card: { gap: 8 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  type: { fontWeight: '800', color: colors.navy },
  rem: { fontWeight: '900' },
  progress: { height: 7, borderRadius: radius.pill, backgroundColor: colors.surfaceAlt },
  meta: { color: colors.textSecondary, fontWeight: '600' },
  btn: { borderRadius: radius.md, marginTop: 4 },
  btnContent: { height: 48 },
});
