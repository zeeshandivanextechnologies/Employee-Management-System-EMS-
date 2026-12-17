import React, { useEffect, useMemo, useState } from 'react';
import { Modal, Platform, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, Button, Chip, Surface, Text, TextInput } from 'react-native-paper';
import { Card, ScreenShell, SectionTitle } from '../../components/AppUI';
import { colors, radius } from '../../theme/tokens';
import { translateTitle, useAppLang } from '../../theme/i18n';
import { useAppTheme } from '../../context/ThemeContext';
import { apiClient, getEmployeeCode } from '../../config/api';

export default function AttendanceScreen({
  onBack,
  onNavigate,
}: {
  onBack?: () => void;
  onNavigate?: (s: string) => void;
}) {
  const lang = useAppLang();
  const { isDark } = useAppTheme();
  const empCode = getEmployeeCode();
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [liveTimer, setLiveTimer] = useState('');
  const [corrModal, setCorrModal] = useState(false);
  const [corrDate, setCorrDate] = useState(new Date().toISOString().slice(0, 10));
  const [corrReason, setCorrReason] = useState('');
  const [corrSaving, setCorrSaving] = useState(false);

  useEffect(() => {
    const todayStr = new Date().toISOString().slice(0, 10);
    const todayRec = logs.find((r) => String(r.attendance_date || r.date || '').slice(0, 10) === todayStr);
    const checkInStr = todayRec?.check_in || todayRec?.checkIn;
    const checkOutStr = todayRec?.check_out || todayRec?.checkOut;
    if (!checkInStr || checkOutStr) {
      setLiveTimer('');
      return;
    }
    const updateTimer = () => {
      const m = String(checkInStr).match(/(\d{1,2}):(\d{2})/);
      if (!m) return;
      const now = new Date();
      const start = new Date(now);
      let hr = Number(m[1]);
      if (/pm/i.test(String(checkInStr)) && hr < 12) hr += 12;
      if (/am/i.test(String(checkInStr)) && hr === 12) hr = 0;
      start.setHours(hr, Number(m[2]), 0, 0);
      const diffSec = Math.max(0, Math.floor((now.getTime() - start.getTime()) / 1000));
      const h = String(Math.floor(diffSec / 3600)).padStart(2, '0');
      const min = String(Math.floor((diffSec % 3600) / 60)).padStart(2, '0');
      const s = String(diffSec % 60).padStart(2, '0');
      setLiveTimer(`${h}h ${min}m ${s}s`);
    };
    updateTimer();
    const id = setInterval(updateTimer, 1000);
    return () => clearInterval(id);
  }, [logs]);

  const handleSubmitCorrection = async () => {
    if (!corrReason.trim()) return;
    setCorrSaving(true);
    try {
      await apiClient.post('/support/tickets', {
        employeeCode: empCode,
        category: 'Attendance Correction',
        subject: `Attendance Regularization (${corrDate})`,
        description: corrReason.trim(),
      });
      setCorrModal(false);
      setCorrReason('');
    } catch {} finally {
      setCorrSaving(false);
    }
  };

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
          <Text variant="labelSmall" style={[styles.statLabel, isDark && { color: '#94A3B8' }]}>
            {translateTitle('Present', lang)}
          </Text>
        </Card>
        <Card style={styles.statCard}>
          <Text variant="headlineSmall" style={[styles.statVal, { color: colors.warning }]}>
            {stats.late}
          </Text>
          <Text variant="labelSmall" style={[styles.statLabel, isDark && { color: '#94A3B8' }]}>
            Late
          </Text>
        </Card>
        <Card style={styles.statCard}>
          <Text variant="headlineSmall" style={[styles.statVal, { color: colors.primary }]}>
            {stats.total}
          </Text>
          <Text variant="labelSmall" style={[styles.statLabel, isDark && { color: '#94A3B8' }]}>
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
        {translateTitle('Open Check In / Check Out', lang)}
      </Button>

      <SectionTitle title={translateTitle('Attendance & Leave Tools', lang)} />
      <View style={styles.grid}>
        {(
          [
            { label: translateTitle('History', lang), icon: 'time-outline', target: 'Attendance History', bg: '#EFF6FF', fg: '#2563EB' },
            { label: translateTitle('Calendar', lang), icon: 'calendar-outline', target: 'Monthly Attendance Calendar', bg: '#F5F3FF', fg: '#7C3AED' },
            { label: translateTitle('Apply Leave', lang), icon: 'airplane-outline', target: 'Leave Application', bg: '#ECFDF5', fg: '#059669' },
            { label: translateTitle('Leave Balance', lang), icon: 'pie-chart-outline', target: 'Leave Balance', bg: '#FFFBEB', fg: '#D97706' },
            { label: translateTitle('Leave History', lang), icon: 'list-outline', target: 'Leave History', bg: '#E0F2FE', fg: '#0284C7' },
            { label: translateTitle('Holidays', lang), icon: 'sunny-outline', target: 'Holiday Calendar', bg: '#FEF2F2', fg: '#DC2626' },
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
            <Surface elevation={1} style={[styles.gridSurface, isDark && { backgroundColor: '#0F172A', borderColor: '#1E293B' }]}>
              <View style={[styles.gridIcon, { backgroundColor: isDark ? '#1E293B' : item.bg }]}>
                <Ionicons name={item.icon} size={20} color={isDark ? '#93C5FD' : item.fg} />
              </View>
              <Text variant="labelSmall" style={[styles.gridLabel, isDark && { color: '#E2E8F0' }]} numberOfLines={1}>
                {item.label}
              </Text>
            </Surface>
          </TouchableOpacity>
        ))}
      </View>

      {liveTimer ? (
        <Card style={{ padding: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Ionicons name="timer-outline" size={20} color={colors.primary} />
            <Text variant="titleSmall" style={{ fontWeight: '700', color: isDark ? '#F8FAFC' : colors.navy }}>
              Live Working Hours
            </Text>
          </View>
          <Chip compact style={{ backgroundColor: isDark ? '#1E293B' : colors.primaryLight }} textStyle={{ color: isDark ? '#93C5FD' : colors.primary, fontWeight: '800' }}>
            {liveTimer}
          </Chip>
        </Card>
      ) : null}

      <Button mode="outlined" icon="calendar-edit" onPress={() => setCorrModal(true)} style={{ borderRadius: radius.md }}>
        Request Attendance Correction
      </Button>

      <SectionTitle title={translateTitle('Recent Logs', lang)} />
      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="small" color={colors.primary} />
        </View>
      ) : logs.length === 0 ? (
        <Card style={styles.emptyCard}>
          <Text variant="titleSmall" style={[styles.logDate, isDark && { color: '#E2E8F0' }]}>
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
                <Text variant="titleSmall" style={[styles.logDate, isDark && { color: '#E2E8F0' }]}>
                  {String(log.attendance_date || log.date || '').slice(0, 10)}
                </Text>
                <Chip
                  compact
                  style={{
                    backgroundColor: isDark
                      ? isPresent ? '#064E3B' : '#451A03'
                      : isPresent ? colors.successLight : colors.warningLight,
                  }}
                  textStyle={{
                    fontSize: 11,
                    fontWeight: '700',
                    color: isDark
                      ? isPresent ? '#6EE7B7' : '#FCD34D'
                      : isPresent ? colors.success : colors.warning,
                  }}
                >
                  {status}
                </Chip>
              </View>
              <View style={styles.logMetaRow}>
                <Text variant="bodySmall" style={[styles.logMeta, isDark && { color: '#94A3B8' }]}>
                  In: <Text style={[styles.bold, isDark && { color: '#F1F5F9' }]}>{checkIn}</Text>
                </Text>
                <Text variant="bodySmall" style={[styles.logMeta, isDark && { color: '#94A3B8' }]}>
                  Out: <Text style={[styles.bold, isDark && { color: '#F1F5F9' }]}>{checkOut}</Text>
                </Text>
                <Text variant="bodySmall" style={[styles.hours, isDark && { color: '#93C5FD' }]}>
                  {hours}
                </Text>
              </View>
            </Card>
          );
        })
      )}
      <Modal visible={corrModal} transparent animationType="slide" onRequestClose={() => setCorrModal(false)}>
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'center', padding: 20 }}>
          <View style={{ backgroundColor: isDark ? '#0F172A' : '#fff', borderRadius: radius.lg, padding: 16, gap: 12 }}>
            <Text variant="titleMedium" style={{ fontWeight: '700', color: isDark ? '#F8FAFC' : colors.navy }}>
              Attendance Correction Request
            </Text>
            <TextInput label="Date (YYYY-MM-DD)" mode="outlined" dense value={corrDate} onChangeText={setCorrDate} />
            <TextInput
              label="Reason (Missing punch / Late mark)"
              mode="outlined"
              multiline
              numberOfLines={3}
              value={corrReason}
              onChangeText={setCorrReason}
            />
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 10 }}>
              <Button mode="outlined" style={{ flex: 1 }} onPress={() => setCorrModal(false)}>
                Cancel
              </Button>
              <Button mode="contained" style={{ flex: 1 }} loading={corrSaving} disabled={corrSaving || !corrReason.trim()} onPress={handleSubmitCorrection}>
                Submit
              </Button>
            </View>
          </View>
        </View>
      </Modal>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  statsRow: { flexDirection: 'row', gap: 10 },
  statCard: { flex: 1, alignItems: 'center', paddingVertical: 16, gap: 4, borderRadius: 16, borderWidth: 1, borderColor: '#E2E8F0' },
  statVal: { fontWeight: '900' },
  statLabel: { color: colors.textSecondary, fontWeight: '700' },
  ctaBtn: { borderRadius: 14, elevation: 2 },
  ctaContent: { height: 50 },
  ctaLabel: { fontSize: 14, fontWeight: '800', letterSpacing: 0.2 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  gridItem: { width: '31.2%' },
  gridSurface: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 8,
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: colors.border,
    shadowColor: '#0F172A',
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
  },
  gridIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  gridLabel: { color: colors.navy, fontWeight: '700', textAlign: 'center', fontSize: 11.5 },
  center: { paddingVertical: 24, alignItems: 'center' },
  emptyCard: { alignItems: 'center', paddingVertical: 20 },
  logCard: { gap: 10, borderRadius: 16 },
  logTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  logDate: { fontWeight: '800', color: colors.navy },
  logMetaRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  logMeta: { color: colors.textSecondary },
  bold: { fontWeight: '700', color: colors.text },
  hours: { fontWeight: '800', color: colors.primary },
});
