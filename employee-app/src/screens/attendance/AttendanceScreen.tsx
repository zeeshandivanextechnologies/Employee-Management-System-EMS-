import React, { useEffect, useMemo, useState } from 'react';
import { Modal, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, Button, Text, TextInput } from 'react-native-paper';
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

  const todayStr = useMemo(() => new Date().toISOString().slice(0, 10), []);
  const todayRecord = useMemo(
    () => logs.find((r) => String(r.attendance_date || r.date || '').slice(0, 10) === todayStr),
    [logs, todayStr]
  );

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

  const todayStatus = todayRecord?.attendance_type || todayRecord?.status || 'Not Marked';
  const todayIn = todayRecord?.check_in || todayRecord?.checkIn || '—';
  const todayOut = todayRecord?.check_out || todayRecord?.checkOut || '—';
  const todayHours = todayRecord?.total_hours || todayRecord?.workHours || todayRecord?.work_hours || '—';
  const isCheckedIn = Boolean(todayRecord?.check_in || todayRecord?.checkIn) && !(todayRecord?.check_out || todayRecord?.checkOut);
  const hasCheckedOut = Boolean(todayRecord?.check_out || todayRecord?.checkOut);
  const isPresentToday = ['Present', 'WFH', 'Late'].includes(String(todayStatus));

  const tools = [
    { label: translateTitle('History', lang), icon: 'time-outline' as const, target: 'Attendance History', bg: '#EFF6FF', fg: '#2563EB', desc: 'Past records' },
    { label: translateTitle('Calendar', lang), icon: 'calendar-outline' as const, target: 'Monthly Attendance Calendar', bg: '#F5F3FF', fg: '#7C3AED', desc: 'Monthly view' },
    { label: translateTitle('Apply Leave', lang), icon: 'airplane-outline' as const, target: 'Leave Application', bg: '#ECFDF5', fg: '#059669', desc: 'Request time off' },
    { label: translateTitle('Leave Balance', lang), icon: 'pie-chart-outline' as const, target: 'Leave Balance', bg: '#FFFBEB', fg: '#D97706', desc: 'Available quota' },
    { label: translateTitle('Leave History', lang), icon: 'list-outline' as const, target: 'Leave History', bg: '#E0F2FE', fg: '#0284C7', desc: 'Past requests' },
    { label: translateTitle('Holidays', lang), icon: 'sunny-outline' as const, target: 'Holiday Calendar', bg: '#FEF2F2', fg: '#DC2626', desc: 'Company holidays' },
  ];

  if (loading) {
    return (
      <ScreenShell title="Attendance" subtitle="Track your day, leaves and logs" onBack={onBack}>
        <View style={styles.fullLoader}>
          <View style={[styles.fullLoaderCard, isDark && { backgroundColor: '#0F172A', borderColor: '#1E293B' }]}>
            <View style={[styles.fullLoaderIcon, isDark && { backgroundColor: '#172554' }]}>
              <ActivityIndicator size="large" color={colors.primary} />
            </View>
            <Text style={[styles.fullLoaderTitle, isDark && { color: '#F1F5F9' }]}>Loading attendance</Text>
            <Text style={[styles.fullLoaderText, isDark && { color: '#94A3B8' }]}>
              Fetching your shift, stats, and recent logs...
            </Text>
          </View>
        </View>
      </ScreenShell>
    );
  }

  return (
    <ScreenShell title="Attendance" subtitle="Track your day, leaves and logs" onBack={onBack}>
      <View style={[styles.hero, isDark && { backgroundColor: '#0F172A', borderColor: '#1E293B' }]}>
        <View style={styles.heroGlowA} pointerEvents="none" />
        <View style={styles.heroGlowB} pointerEvents="none" />
        <View style={styles.heroTop}>
          <View style={{ flex: 1 }}>
            <Text style={styles.heroEyebrow}>TODAY • {todayStr}</Text>
            <Text style={styles.heroTitle}>
              {isCheckedIn ? 'You are checked in' : hasCheckedOut ? 'Shift completed' : "Let's mark attendance"}
            </Text>
            <Text style={styles.heroSub}>
              {isCheckedIn ? 'Your work session is running right now.' : hasCheckedOut ? 'Great job, your day is logged.' : 'Punch in to start tracking your work hours.'}
            </Text>
          </View>
          <View style={[styles.statusPill, isCheckedIn ? styles.statusPillLive : isPresentToday ? styles.statusPillDone : styles.statusPillIdle]}>
            <View style={[styles.statusDot, { backgroundColor: isCheckedIn ? '#4ADE80' : isPresentToday ? '#60A5FA' : '#CBD5E1' }]} />
            <Text style={styles.statusPillText}>{isCheckedIn ? 'Live' : hasCheckedOut ? 'Done' : isPresentToday ? todayStatus : 'Pending'}</Text>
          </View>
        </View>

        <View style={styles.metricsRow}>
          <View style={styles.metricCard}>
            <View style={styles.metricIconWrap}>
              <Ionicons name="log-in-outline" size={16} color="#BFDBFE" />
            </View>
            <Text style={styles.metricLabel}>Check In</Text>
            <Text style={styles.metricValue} numberOfLines={1}>{todayIn}</Text>
          </View>
          <View style={styles.metricCard}>
            <View style={styles.metricIconWrap}>
              <Ionicons name="log-out-outline" size={16} color="#BFDBFE" />
            </View>
            <Text style={styles.metricLabel}>Check Out</Text>
            <Text style={styles.metricValue} numberOfLines={1}>{todayOut}</Text>
          </View>
          <View style={styles.metricCard}>
            <View style={styles.metricIconWrap}>
              <Ionicons name="timer-outline" size={16} color="#BFDBFE" />
            </View>
            <Text style={styles.metricLabel}>Work Time</Text>
            <Text style={[styles.metricValue, isCheckedIn && { color: '#86EFAC' }]} numberOfLines={1}>
              {liveTimer || String(todayHours)}
            </Text>
          </View>
        </View>

        <TouchableOpacity
          style={[styles.heroCta, isDark && { backgroundColor: '#2563EB' }]}
          onPress={() => onNavigate?.('Check In / Out')}
          activeOpacity={0.85}
        >
          <View style={styles.heroCtaLeft}>
            <View style={styles.heroCtaIcon}>
              <Ionicons name={isCheckedIn ? 'stop-circle-outline' : 'finger-print-outline'} size={20} color="#1D4ED8" />
            </View>
            <View>
              <Text style={styles.heroCtaTitle}>{isCheckedIn ? 'Continue to Check Out' : 'Open Check In / Out'}</Text>
              <Text style={styles.heroCtaSub}>{isCheckedIn ? 'End your session securely' : 'Mark attendance with one tap'}</Text>
            </View>
          </View>
          <Ionicons name="arrow-forward" size={18} color="#1D4ED8" />
        </TouchableOpacity>
      </View>

      <View style={styles.statsRow}>
        <View style={[styles.statCard, isDark && { backgroundColor: '#0F172A', borderColor: '#1E293B' }]}>
          <View style={[styles.statIcon, { backgroundColor: isDark ? '#052E2B' : '#ECFDF5' }]}>
            <Ionicons name="checkmark-circle" size={18} color="#059669" />
          </View>
          <Text style={[styles.statValue, { color: '#059669' }]}>{stats.present}</Text>
          <Text style={[styles.statLabel, isDark && { color: '#94A3B8' }]}>{translateTitle('Present', lang)}</Text>
        </View>
        <View style={[styles.statCard, isDark && { backgroundColor: '#0F172A', borderColor: '#1E293B' }]}>
          <View style={[styles.statIcon, { backgroundColor: isDark ? '#3A2505' : '#FFFBEB' }]}>
            <Ionicons name="time" size={18} color="#D97706" />
          </View>
          <Text style={[styles.statValue, { color: '#D97706' }]}>{stats.late}</Text>
          <Text style={[styles.statLabel, isDark && { color: '#94A3B8' }]}>Late</Text>
        </View>
        <View style={[styles.statCard, isDark && { backgroundColor: '#0F172A', borderColor: '#1E293B' }]}>
          <View style={[styles.statIcon, { backgroundColor: isDark ? '#172554' : '#EFF6FF' }]}>
            <Ionicons name="layers" size={18} color="#2563EB" />
          </View>
          <Text style={[styles.statValue, { color: '#2563EB' }]}>{stats.total}</Text>
          <Text style={[styles.statLabel, isDark && { color: '#94A3B8' }]}>Total Logs</Text>
        </View>
      </View>

      <SectionTitle title={translateTitle('Attendance & Leave Tools', lang)} />
      <View style={styles.toolsGrid}>
        {tools.map((item) => (
          <TouchableOpacity
            key={item.target}
            style={[styles.toolCard, isDark && { backgroundColor: '#0F172A', borderColor: '#1E293B' }]}
            onPress={() => onNavigate?.(item.target)}
            activeOpacity={0.8}
          >
            <View style={[styles.toolIcon, { backgroundColor: isDark ? '#1E293B' : item.bg }]}>
              <Ionicons name={item.icon} size={20} color={isDark ? '#93C5FD' : item.fg} />
            </View>
            <View style={styles.toolTextWrap}>
              <Text style={[styles.toolLabel, isDark && { color: '#F1F5F9' }]} numberOfLines={1}>{item.label}</Text>
              <Text style={[styles.toolDesc, isDark && { color: '#94A3B8' }]} numberOfLines={1}>{item.desc}</Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color={isDark ? '#64748B' : '#94A3B8'} />
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity
        style={[styles.correctionCard, isDark && { backgroundColor: '#0F172A', borderColor: '#1E293B' }]}
        onPress={() => setCorrModal(true)}
        activeOpacity={0.85}
      >
        <View style={[styles.correctionIcon, isDark && { backgroundColor: '#1E293B' }]}>
          <Ionicons name="create-outline" size={20} color={isDark ? '#93C5FD' : '#2563EB'} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.correctionTitle, isDark && { color: '#F1F5F9' }]}>Request Attendance Correction</Text>
          <Text style={[styles.correctionSub, isDark && { color: '#94A3B8' }]}>Missing punch or wrong timing? Raise a request.</Text>
        </View>
        <View style={[styles.correctionArrow, isDark && { backgroundColor: '#172554' }]}>
          <Ionicons name="arrow-forward" size={16} color={isDark ? '#93C5FD' : '#2563EB'} />
        </View>
      </TouchableOpacity>

      <SectionTitle title={translateTitle('Recent Logs', lang)} actionLabel="View All" onAction={() => onNavigate?.('Attendance History')} />
      {logs.length === 0 ? (
        <Card style={{ ...styles.emptyCard, ...(isDark ? { backgroundColor: '#0F172A', borderColor: '#1E293B' } : {}) }}>
          <View style={[styles.emptyIcon, isDark && { backgroundColor: '#1E293B' }]}>
            <Ionicons name="calendar-clear-outline" size={28} color={isDark ? '#93C5FD' : '#2563EB'} />
          </View>
          <Text style={[styles.emptyTitle, isDark && { color: '#F1F5F9' }]}>No attendance logs yet</Text>
          <Text style={[styles.emptySub, isDark && { color: '#94A3B8' }]}>Your recent check-ins will appear here.</Text>
        </Card>
      ) : (
        logs.slice(0, 6).map((log, i) => {
          const status = log.attendance_type || log.status || 'Present';
          const isPresent = status === 'Present' || status === 'WFH';
          const isLate = status === 'Late';
          const checkIn = log.checkIn || log.check_in || '—';
          const checkOut = log.checkOut || log.check_out || '—';
          const hours = log.total_hours || log.workHours || log.work_hours || '—';
          const accent = isPresent ? '#059669' : isLate ? '#D97706' : '#64748B';
          return (
            <View key={log.id || i} style={[styles.logCard, isDark && { backgroundColor: '#0F172A', borderColor: '#1E293B' }]}>
              <View style={[styles.logAccent, { backgroundColor: accent }]} />
              <View style={styles.logMain}>
                <View style={styles.logTop}>
                  <View>
                    <Text style={[styles.logDate, isDark && { color: '#F1F5F9' }]}>
                      {String(log.attendance_date || log.date || '').slice(0, 10)}
                    </Text>
                    <Text style={[styles.logDayHint, isDark && { color: '#64748B' }]}>Attendance record</Text>
                  </View>
                  <View style={[styles.logBadge, { backgroundColor: isDark ? (isPresent ? '#052E2B' : '#3A2505') : (isPresent ? '#ECFDF5' : '#FFFBEB') }]}>
                    <Text style={[styles.logBadgeText, { color: isPresent ? (isDark ? '#6EE7B7' : '#059669') : (isDark ? '#FCD34D' : '#D97706') }]}>
                      {status}
                    </Text>
                  </View>
                </View>
                <View style={styles.logMetaRow}>
                  <View style={styles.logMetaItem}>
                    <Text style={[styles.logMetaLabel, isDark && { color: '#94A3B8' }]}>In</Text>
                    <Text style={[styles.logMetaValue, isDark && { color: '#E2E8F0' }]}>{checkIn}</Text>
                  </View>
                  <View style={[styles.logDivider, isDark && { backgroundColor: '#1E293B' }]} />
                  <View style={styles.logMetaItem}>
                    <Text style={[styles.logMetaLabel, isDark && { color: '#94A3B8' }]}>Out</Text>
                    <Text style={[styles.logMetaValue, isDark && { color: '#E2E8F0' }]}>{checkOut}</Text>
                  </View>
                  <View style={[styles.logDivider, isDark && { backgroundColor: '#1E293B' }]} />
                  <View style={styles.logMetaItem}>
                    <Text style={[styles.logMetaLabel, isDark && { color: '#94A3B8' }]}>Hours</Text>
                    <Text style={[styles.logMetaValue, { color: isDark ? '#93C5FD' : colors.primary }]}>{hours}</Text>
                  </View>
                </View>
              </View>
            </View>
          );
        })
      )}

      <Modal visible={corrModal} transparent animationType="slide" onRequestClose={() => setCorrModal(false)}>
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalBox, isDark && { backgroundColor: '#0F172A', borderColor: '#1E293B' }]}>
            <View style={styles.modalHeader}>
              <View style={[styles.modalIcon, isDark && { backgroundColor: '#172554' }]}>
                <Ionicons name="create-outline" size={20} color={isDark ? '#93C5FD' : '#2563EB'} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.modalTitle, isDark && { color: '#F8FAFC' }]}>Attendance Correction</Text>
                <Text style={[styles.modalSub, isDark && { color: '#94A3B8' }]}>Submit a request for missing punch or wrong timing.</Text>
              </View>
            </View>
            <TextInput
              label="Date (YYYY-MM-DD)"
              mode="outlined"
              dense
              value={corrDate}
              onChangeText={setCorrDate}
              outlineColor={isDark ? '#334155' : '#CBD5E1'}
              activeOutlineColor={colors.primary}
              textColor={isDark ? '#F8FAFC' : colors.text}
              style={{ backgroundColor: isDark ? '#111C30' : '#FFFFFF' }}
            />
            <TextInput
              label="Reason (Missing punch / Late mark)"
              mode="outlined"
              multiline
              numberOfLines={4}
              value={corrReason}
              onChangeText={setCorrReason}
              outlineColor={isDark ? '#334155' : '#CBD5E1'}
              activeOutlineColor={colors.primary}
              textColor={isDark ? '#F8FAFC' : colors.text}
              style={{ backgroundColor: isDark ? '#111C30' : '#FFFFFF' }}
            />
            <View style={styles.modalActions}>
              <Button mode="outlined" style={styles.modalBtn} onPress={() => setCorrModal(false)} textColor={isDark ? '#CBD5E1' : colors.textSecondary}>
                Cancel
              </Button>
              <Button
                mode="contained"
                style={styles.modalBtn}
                buttonColor={colors.primary}
                loading={corrSaving}
                disabled={corrSaving || !corrReason.trim()}
                onPress={handleSubmitCorrection}
              >
                Submit Request
              </Button>
            </View>
          </View>
        </View>
      </Modal>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  hero: {
    backgroundColor: '#1D4ED8',
    borderRadius: 26,
    padding: 20,
    gap: 18,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#1D4ED8',
    shadowColor: '#1D4ED8',
    shadowOpacity: 0.22,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 10 },
    elevation: 6,
  },
  heroGlowA: { position: 'absolute', top: -40, right: -20, width: 160, height: 160, borderRadius: 80, backgroundColor: 'rgba(255,255,255,0.12)' },
  heroGlowB: { position: 'absolute', bottom: -30, left: 40, width: 120, height: 120, borderRadius: 60, backgroundColor: 'rgba(255,255,255,0.08)' },
  heroTop: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  heroEyebrow: { color: 'rgba(255,255,255,0.72)', fontSize: 11, fontWeight: '800', letterSpacing: 0.8 },
  heroTitle: { color: '#FFFFFF', fontSize: 24, fontWeight: '900', marginTop: 8, letterSpacing: -0.5 },
  heroSub: { color: 'rgba(255,255,255,0.78)', fontSize: 13, lineHeight: 19, marginTop: 6, maxWidth: 260 },
  statusPill: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 999, alignSelf: 'flex-start' },
  statusPillLive: { backgroundColor: 'rgba(34,197,94,0.18)', borderWidth: 1, borderColor: 'rgba(74,222,128,0.35)' },
  statusPillDone: { backgroundColor: 'rgba(255,255,255,0.14)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)' },
  statusPillIdle: { backgroundColor: 'rgba(255,255,255,0.12)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.18)' },
  statusDot: { width: 8, height: 8, borderRadius: 4 },
  statusPillText: { color: '#FFFFFF', fontSize: 11, fontWeight: '800' },
  metricsRow: { flexDirection: 'row', gap: 10 },
  metricCard: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
    borderRadius: 16,
    padding: 12,
    gap: 6,
  },
  metricIconWrap: { width: 28, height: 28, borderRadius: 9, backgroundColor: 'rgba(255,255,255,0.12)', alignItems: 'center', justifyContent: 'center' },
  metricLabel: { color: 'rgba(255,255,255,0.72)', fontSize: 11, fontWeight: '700' },
  metricValue: { color: '#FFFFFF', fontSize: 14, fontWeight: '800' },
  heroCta: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    paddingVertical: 14,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  heroCtaLeft: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
  heroCtaIcon: { width: 42, height: 42, borderRadius: 14, backgroundColor: '#EFF6FF', alignItems: 'center', justifyContent: 'center' },
  heroCtaTitle: { color: '#0F172A', fontSize: 14, fontWeight: '800' },
  heroCtaSub: { color: '#64748B', fontSize: 11, marginTop: 2, fontWeight: '600' },

  statsRow: { flexDirection: 'row', gap: 10 },
  statCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    paddingVertical: 16,
    paddingHorizontal: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 6,
  },
  statIcon: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginBottom: 2 },
  statValue: { fontSize: 24, fontWeight: '900' },
  statLabel: { color: colors.textSecondary, fontSize: 11, fontWeight: '700', textAlign: 'center' },

  toolsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  toolCard: {
    width: '48.3%',
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minHeight: 76,
  },
  toolIcon: { width: 42, height: 42, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  toolTextWrap: { flex: 1 },
  toolLabel: { color: colors.navy, fontSize: 13, fontWeight: '800' },
  toolDesc: { color: colors.textMuted, fontSize: 10, marginTop: 2, fontWeight: '600' },

  correctionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  correctionIcon: { width: 46, height: 46, borderRadius: 15, backgroundColor: '#EFF6FF', alignItems: 'center', justifyContent: 'center' },
  correctionTitle: { color: colors.navy, fontSize: 14, fontWeight: '800' },
  correctionSub: { color: colors.textSecondary, fontSize: 12, marginTop: 3, lineHeight: 17 },
  correctionArrow: { width: 34, height: 34, borderRadius: 11, backgroundColor: '#EFF6FF', alignItems: 'center', justifyContent: 'center' },

  fullLoader: { minHeight: 420, alignItems: 'center', justifyContent: 'center', paddingVertical: 40 },
  fullLoaderCard: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 24,
    paddingVertical: 34,
    paddingHorizontal: 24,
    alignItems: 'center',
    gap: 10,
  },
  fullLoaderIcon: {
    width: 72,
    height: 72,
    borderRadius: 22,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  fullLoaderTitle: { color: colors.navy, fontSize: 18, fontWeight: '900' },
  fullLoaderText: { color: colors.textSecondary, fontSize: 13, fontWeight: '600', textAlign: 'center', lineHeight: 19 },
  center: { paddingVertical: 28, alignItems: 'center' },
  emptyCard: { alignItems: 'center', paddingVertical: 28, borderRadius: 20, gap: 8 },
  emptyIcon: { width: 58, height: 58, borderRadius: 18, backgroundColor: '#EFF6FF', alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  emptyTitle: { color: colors.navy, fontSize: 16, fontWeight: '800' },
  emptySub: { color: colors.textSecondary, fontSize: 12 },

  logCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    flexDirection: 'row',
    overflow: 'hidden',
  },
  logAccent: { width: 5 },
  logMain: { flex: 1, padding: 14, gap: 14 },
  logTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 },
  logDate: { color: colors.navy, fontSize: 15, fontWeight: '800' },
  logDayHint: { color: colors.textMuted, fontSize: 11, marginTop: 3, fontWeight: '600' },
  logBadge: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999 },
  logBadgeText: { fontSize: 11, fontWeight: '800' },
  logMetaRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'transparent' },
  logMetaItem: { flex: 1, gap: 4 },
  logMetaLabel: { color: colors.textMuted, fontSize: 10, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.4 },
  logMetaValue: { color: colors.text, fontSize: 13, fontWeight: '800' },
  logDivider: { width: 1, height: 28, backgroundColor: '#E2E8F0', marginHorizontal: 10 },

  modalBackdrop: { flex: 1, backgroundColor: 'rgba(15,23,42,0.45)', justifyContent: 'center', padding: 20 },
  modalBox: { backgroundColor: '#fff', borderRadius: 24, padding: 20, gap: 14, borderWidth: 1, borderColor: '#E2E8F0' },
  modalHeader: { flexDirection: 'row', gap: 12, alignItems: 'flex-start', marginBottom: 2 },
  modalIcon: { width: 44, height: 44, borderRadius: 14, backgroundColor: '#EFF6FF', alignItems: 'center', justifyContent: 'center' },
  modalTitle: { color: colors.navy, fontSize: 18, fontWeight: '900' },
  modalSub: { color: colors.textSecondary, fontSize: 12, lineHeight: 18, marginTop: 3 },
  modalActions: { flexDirection: 'row', gap: 10, marginTop: 4 },
  modalBtn: { flex: 1, borderRadius: 12 },
});
