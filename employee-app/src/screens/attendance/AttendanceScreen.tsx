import React, { useEffect, useMemo, useState } from 'react';
import { Platform, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, Button, Chip, Surface, Text } from 'react-native-paper';
import { Card, ScreenShell, SectionTitle } from '../../components/AppUI';
import { colors, radius } from '../../theme/tokens';
import { translateTitle, useAppLang } from '../../theme/i18n';
import { apiClient, getEmployeeCode } from '../../config/api';

export default function AttendanceScreen({
  onBack,
  onNavigate,
}: {
  onBack?: () => void;
  onNavigate?: (s: string) => void;
}) {
  const lang = useAppLang();
  const empCode = getEmployeeCode();
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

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
        setLogs(rows);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [empCode]);

  const stats = useMemo(() => {
    return {
      present: logs.filter((l) => {
        const st = l.attendance_type || l.status || '';
        return st === 'Present' || st === 'WFH';
      }).length,
      late: logs.filter((l) => (l.attendance_type || l.status) === 'Late').length,
      total: logs.length,
    };
  }, [logs]);

  return (
    <ScreenShell title="Attendance" subtitle="Live attendance & shift summary" onBack={onBack}>
      <View style={styles.statsRow}>
        <Card style={styles.statCard}>
          <Text variant="headlineSmall" style={[styles.statVal, { color: colors.success }]}>
            {stats.present}
          </Text>
          <Text variant="labelSmall" style={styles.statLabel}>
            {translateTitle('Present', lang)}
          </Text>
        </Card>
        <Card style={styles.statCard}>
          <Text variant="headlineSmall" style={[styles.statVal, { color: colors.warning }]}>
            {stats.late}
          </Text>
          <Text variant="labelSmall" style={styles.statLabel}>
            Late
          </Text>
        </Card>
        <Card style={styles.statCard}>
          <Text variant="headlineSmall" style={[styles.statVal, { color: colors.primary }]}>
            {stats.total}
          </Text>
          <Text variant="labelSmall" style={styles.statLabel}>
            Total Logs
          </Text>
        </Card>
      </View>

      <Button
        mode="contained"
        icon="clock-check-outline"
        onPress={() => onNavigate?.('Check In / Out')}
        style={styles.ctaBtn}
        contentStyle={styles.ctaContent}
        labelStyle={styles.ctaLabel}
      >
        Open Check In / Check Out
      </Button>

      <SectionTitle title="Attendance & Leave Tools" />
      <View style={styles.grid}>
        {(
          [
            { label: 'History', icon: 'time-outline', target: 'Attendance History', bg: '#EFF6FF', fg: '#2563EB' },
            { label: 'Calendar', icon: 'calendar-outline', target: 'Monthly Attendance Calendar', bg: '#F5F3FF', fg: '#7C3AED' },
            { label: 'Apply Leave', icon: 'airplane-outline', target: 'Leave Application', bg: '#ECFDF5', fg: '#059669' },
            { label: 'Leave Balance', icon: 'pie-chart-outline', target: 'Leave Balance', bg: '#FFFBEB', fg: '#D97706' },
            { label: 'Leave History', icon: 'list-outline', target: 'Leave History', bg: '#E0F2FE', fg: '#0284C7' },
            { label: 'Holidays', icon: 'sunny-outline', target: 'Holiday Calendar', bg: '#FEF2F2', fg: '#DC2626' },
          ] as {
            label: string;
            icon: keyof typeof Ionicons.glyphMap;
            target: string;
            bg: string;
            fg: string;
          }[]
        ).map((item) => (
          <TouchableOpacity
            key={item.label}
            style={styles.gridItem}
            onPress={() => onNavigate?.(item.target)}
            activeOpacity={0.75}
          >
            <Surface elevation={1} style={styles.gridSurface}>
              <View style={[styles.gridIcon, { backgroundColor: item.bg }]}>
                <Ionicons name={item.icon} size={20} color={item.fg} />
              </View>
              <Text variant="labelSmall" style={styles.gridLabel} numberOfLines={1}>
                {item.label}
              </Text>
            </Surface>
          </TouchableOpacity>
        ))}
      </View>

      <SectionTitle title="Recent Logs" />
      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="small" color={colors.primary} />
        </View>
      ) : logs.length === 0 ? (
        <Card style={styles.emptyCard}>
          <Text variant="titleSmall" style={styles.logDate}>
            No attendance logs yet
          </Text>
        </Card>
      ) : (
        logs.slice(0, 6).map((log, i) => {
          const status = log.attendance_type || log.status || 'Present';
          const isPresent = status === 'Present' || status === 'WFH';
          const checkIn = log.checkIn || log.check_in || '—';
          const checkOut = log.checkOut || log.check_out || '—';
          const hours = log.total_hours || log.workHours || log.work_hours || '—';
          return (
            <Card key={log.id || i} style={styles.logCard}>
              <View style={styles.logTop}>
                <Text variant="titleSmall" style={styles.logDate}>
                  {String(log.attendance_date || log.date || '').slice(0, 10)}
                </Text>
                <Chip
                  compact
                  style={{
                    backgroundColor: isPresent ? colors.successLight : colors.warningLight,
                  }}
                  textStyle={{
                    fontSize: 11,
                    fontWeight: '700',
                    color: isPresent ? colors.success : colors.warning,
                  }}
                >
                  {status}
                </Chip>
              </View>
              <View style={styles.logMetaRow}>
                <Text variant="bodySmall" style={styles.logMeta}>
                  In: <Text style={styles.bold}>{checkIn}</Text>
                </Text>
                <Text variant="bodySmall" style={styles.logMeta}>
                  Out: <Text style={styles.bold}>{checkOut}</Text>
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
  statCard: { flex: 1, alignItems: 'center', paddingVertical: 14, gap: 4 },
  statVal: { fontWeight: '900' },
  statLabel: { color: colors.textSecondary, fontWeight: '700' },
  ctaBtn: { borderRadius: radius.md },
  ctaContent: { height: 48 },
  ctaLabel: { fontSize: 14, fontWeight: '800' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  gridItem: { width: '31.2%' },
  gridSurface: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    paddingVertical: 14,
    paddingHorizontal: 8,
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  gridIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  gridLabel: { color: colors.navy, fontWeight: '700', textAlign: 'center' },
  center: { paddingVertical: 24, alignItems: 'center' },
  emptyCard: { alignItems: 'center', paddingVertical: 20 },
  logCard: { gap: 8 },
  logTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  logDate: { fontWeight: '800', color: colors.navy },
  logMetaRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  logMeta: { color: colors.textSecondary },
  bold: { fontWeight: '700', color: colors.text },
  hours: { fontWeight: '800', color: colors.primary },
});
