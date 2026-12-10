import React, { useEffect, useMemo, useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { ActivityIndicator, Chip, SegmentedButtons, Text } from 'react-native-paper';
import { Card, ScreenShell } from '../../components/AppUI';
import { colors } from '../../theme/tokens';
import { apiClient, getEmployeeCode } from '../../config/api';

interface AttendanceRow {
  id: string | number;
  date: string;
  checkIn?: string;
  checkOut?: string;
  check_in?: string;
  check_out?: string;
  workHours?: string;
  attendance_type?: string;
  attendance_date?: string;
  total_hours?: string | number;
  work_hours?: string;
  status: string;
  workMode?: string;
  work_mode?: string;
}

export default function AttendanceHistoryScreen({ onBack }: { onBack?: () => void }) {
  const empCode = getEmployeeCode();
  const [records, setRecords] = useState<AttendanceRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');

  useEffect(() => {
    let active = true;
    apiClient
      .get(`/attendance/my-records?employeeId=${encodeURIComponent(empCode)}`)
      .then((res) => {
        const data = res.data;
        if (!active) return;
        const rows = Array.isArray(data?.records)
          ? data.records
          : Array.isArray(data?.data)
          ? data.data
          : Array.isArray(data?.attendance)
          ? data.attendance
          : [];
        setRecords(rows);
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
    () => records.filter((r) => filter === 'All' || (r.attendance_type || r.status) === filter),
    [records, filter]
  );

  const stats = useMemo(() => {
    return {
      present: records.filter((r) => {
        const st = r.attendance_type || r.status;
        return st === 'Present' || st === 'WFH';
      }).length,
      late: records.filter((r) => (r.attendance_type || r.status) === 'Late').length,
      total: records.length,
    };
  }, [records]);

  return (
    <ScreenShell title="Attendance History" subtitle="Daily punch, shift & hours log" onBack={onBack}>
      <View style={styles.statsRow}>
        <Card style={styles.statCard}>
          <Text variant="titleLarge" style={[styles.statVal, { color: colors.navy }]}>
            {stats.total}
          </Text>
          <Text variant="labelSmall" style={styles.statLabel}>
            Total Days
          </Text>
        </Card>
        <Card style={styles.statCard}>
          <Text variant="titleLarge" style={[styles.statVal, { color: colors.success }]}>
            {stats.present}
          </Text>
          <Text variant="labelSmall" style={styles.statLabel}>
            Present
          </Text>
        </Card>
        <Card style={styles.statCard}>
          <Text variant="titleLarge" style={[styles.statVal, { color: colors.warning }]}>
            {stats.late}
          </Text>
          <Text variant="labelSmall" style={styles.statLabel}>
            Late
          </Text>
        </Card>
      </View>

      <SegmentedButtons
        value={filter}
        onValueChange={setFilter}
        buttons={[
          { value: 'All', label: 'All' },
          { value: 'Present', label: 'Present' },
          { value: 'Late', label: 'Late' },
          { value: 'WFH', label: 'WFH' },
        ]}
      />

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="small" color={colors.primary} />
        </View>
      ) : filtered.length === 0 ? (
        <Card style={styles.emptyCard}>
          <Text variant="titleSmall" style={styles.date}>
            No attendance records found
          </Text>
          <Text variant="bodySmall" style={styles.meta}>
            Your daily check-in &amp; check-out logs will appear here.
          </Text>
        </Card>
      ) : (
        filtered.map((item, idx) => {
          const st = item.attendance_type || item.status || 'Present';
          const isPresent = st === 'Present' || st === 'WFH';
          const isLate = st === 'Late';
          const bg = isPresent
            ? colors.successLight
            : isLate
            ? colors.warningLight
            : colors.primaryLight;
          const fg = isPresent ? colors.success : isLate ? colors.warning : colors.primary;
          const checkIn = item.checkIn || item.check_in || '—';
          const checkOut = item.checkOut || item.check_out || '—';
          const hours = item.total_hours || item.workHours || item.work_hours || '—';
          const mode = item.workMode || item.work_mode || 'Office';

          return (
            <Card key={item.id || idx} style={styles.card}>
              <View style={styles.row}>
                <Text variant="titleSmall" style={styles.date}>
                  {String(item.attendance_date || item.date || '').slice(0, 10)} • {mode}
                </Text>
                <Chip compact style={{ backgroundColor: bg }} textStyle={{ fontSize: 11, fontWeight: '700', color: fg }}>
                  {st}
                </Chip>
              </View>
              <View style={styles.row}>
                <Text variant="bodySmall" style={styles.meta}>
                  In: {checkIn} → Out: {checkOut}
                </Text>
                <Text variant="bodySmall" style={styles.hours}>
                  {hours}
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
  statsRow: { flexDirection: 'row', gap: 10 },
  statCard: { flex: 1, alignItems: 'center', paddingVertical: 12, gap: 2 },
  statVal: { fontWeight: '900' },
  statLabel: { color: colors.textSecondary, fontWeight: '700' },
  center: { paddingVertical: 28, alignItems: 'center' },
  emptyCard: { alignItems: 'center', paddingVertical: 22, gap: 4 },
  card: { gap: 8 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  date: { fontWeight: '800', color: colors.navy },
  meta: { color: colors.textSecondary, fontWeight: '600' },
  hours: { color: colors.primary, fontWeight: '800' },
});
