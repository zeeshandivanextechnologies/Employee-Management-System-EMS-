import React, { useEffect, useMemo, useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { ActivityIndicator, Chip, SegmentedButtons, Text } from 'react-native-paper';
import { Card, ScreenShell } from '../../components/AppUI';
import { colors } from '../../theme/tokens';

const API_BASE =
  Platform.OS === 'web' ? 'http://localhost:5000/api/v1' : 'http://192.168.1.8:5000/api/v1';

export default function LeaveHistoryScreen({ onBack }: { onBack?: () => void }) {
  const empCode = (globalThis as any).__emsEmployeeCode || 'EMP001';
  const [leaves, setLeaves] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');

  useEffect(() => {
    let active = true;
    fetch(`${API_BASE}/leaves`)
      .then((r) => r.json())
      .then((data) => {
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
          <Text variant="titleSmall" style={styles.type}>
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
                <Text variant="titleSmall" style={styles.type}>
                  {item.leaveType || 'Leave'}
                </Text>
                <Chip
                  compact
                  style={{ backgroundColor: bg }}
                  textStyle={{ fontSize: 11, fontWeight: '700', color: fg }}
                >
                  {item.status || 'Pending'}
                </Chip>
              </View>
              <Text variant="bodySmall" style={styles.meta}>
                {String(item.fromDate || '').slice(0, 10)} →{' '}
                {String(item.toDate || '').slice(0, 10)}
              </Text>
              {item.reason ? (
                <Text variant="bodySmall" style={styles.reason} numberOfLines={2}>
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
