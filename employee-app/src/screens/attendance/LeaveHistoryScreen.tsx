import React, { useEffect, useMemo, useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { ActivityIndicator, Chip, SegmentedButtons, Text } from 'react-native-paper';
import { Card, ScreenShell } from '../../components/AppUI';
import { colors } from '../../theme/tokens';
import { useAppTheme } from '../../context/ThemeContext';
import { useDarkOverrides } from '../../theme/darkStyles';
import { apiClient, getEmployeeCode } from '../../config/api';

export default function LeaveHistoryScreen({ onBack }: { onBack?: () => void }) {
  const empCode = getEmployeeCode();
  const { isDark } = useAppTheme();
  const dk = useDarkOverrides();
  const [leaves, setLeaves] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');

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
        const mine = rows.filter((l: any) => {
          const emp = l.employeeId || l.employee_id;
          return !emp || emp === empCode;
        });
        setLeaves(mine);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [empCode]);

  const filtered = useMemo(
    () => leaves.filter((l) => filter === 'All' || l.status === filter),
    [leaves, filter]
  );

  return (
    <ScreenShell title="Leave History" subtitle="Past & pending leave requests" onBack={onBack}>
      <SegmentedButtons
        value={filter}
        onValueChange={setFilter}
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
      ) : filtered.length === 0 ? (
        <Card style={styles.emptyCard}>
          <Text variant="titleSmall" style={[styles.type, dk.text]}>
            No leave requests found
          </Text>
        </Card>
      ) : (
        filtered.map((item, idx) => {
          const isApproved = item.status === 'Approved';
          const isRejected = item.status === 'Rejected';
          const bg = isApproved
            ? colors.successLight
            : isRejected
            ? colors.dangerLight
            : colors.warningLight;
          const fg = isApproved
            ? colors.success
            : isRejected
            ? colors.danger
            : colors.warning;

          return (
            <Card key={item.id || idx} style={styles.card}>
              <View style={styles.row}>
                  <Text variant="titleSmall" style={[styles.type, dk.text]}>
                  {item.leaveType || item.leave_type || 'Leave'}
                </Text>
                <Chip
                  compact
                  style={{ backgroundColor: isDark ? '#1E293B' : bg }}
                  textStyle={{
                    fontSize: 11,
                    fontWeight: '700',
                    color: isDark
                      ? isApproved ? '#6EE7B7' : isRejected ? '#FCA5A5' : '#FCD34D'
                      : fg,
                  }}
                >
                  {item.status || 'Pending'}
                </Chip>
              </View>
              <Text variant="bodySmall" style={[styles.meta, dk.muted]}>
                {String(item.fromDate || item.from_date || item.start_date || '').slice(0, 10)} →{' '}
                {String(item.toDate || item.to_date || item.end_date || '').slice(0, 10)}
              </Text>
              {item.reason ? (
                <Text variant="bodySmall" style={[styles.reason, dk.muted]} numberOfLines={2}>
                  {item.reason}
                </Text>
              ) : null}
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
  card: { gap: 6 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  type: { fontWeight: '800', color: colors.navy },
  meta: { color: colors.textSecondary, fontWeight: '600' },
  reason: { color: colors.textMuted },
});
