import React, { useEffect, useMemo, useState } from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, Text } from 'react-native-paper';
import { Card, ScreenShell } from '../../components/AppUI';
import { colors, radius } from '../../theme/tokens';
import { useAppTheme } from '../../context/ThemeContext';
import { apiClient, getEmployeeCode } from '../../config/api';

export default function MonthlyAttendanceCalendarScreen({ onBack }: { onBack?: () => void }) {
  const empCode = getEmployeeCode();
  const { isDark } = useAppTheme();
  const [monthOffset, setMonthOffset] = useState(0);
  const now = new Date();
  const viewDate = new Date(now.getFullYear(), now.getMonth() + monthOffset, 1);
  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const monthLabel = viewDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const [attendance, setAttendance] = useState<any[]>([]);
  const [holidays, setHolidays] = useState<any[]>([]);
  const [leaves, setLeaves] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDay, setSelectedDay] = useState<number | null>(now.getDate());

  useEffect(() => {
    let active = true;
    Promise.allSettled([
      apiClient.get(`/attendance/my-records?employeeId=${encodeURIComponent(empCode)}`).then((r) => r.data),
      apiClient.get('/holidays').then((r) => r.data),
      apiClient.get('/leaves').then((r) => r.data),
    ])
      .then(([aRes, hRes, lRes]) => {
        if (!active) return;
        if (aRes.status === 'fulfilled') {
          setAttendance(aRes.value?.records || aRes.value?.data || aRes.value?.attendance || []);
        }
        if (hRes.status === 'fulfilled') {
          setHolidays(hRes.value?.data || hRes.value?.holidays || []);
        }
        if (lRes.status === 'fulfilled') {
          const allLeaves = lRes.value?.data || lRes.value?.leaves || [];
          setLeaves(allLeaves.filter((l: any) => (!l.employee_id && !l.employeeId) || (l.employee_id || l.employeeId) === empCode));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [empCode]);

  useEffect(() => {
    if (selectedDay && selectedDay > daysInMonth) setSelectedDay(daysInMonth);
  }, [daysInMonth, selectedDay]);

  const firstDayOffset = new Date(year, month, 1).getDay();
  const days = useMemo(() => {
    const list: ({ day: number; status: string } | null)[] = [];
    for (let i = 0; i < firstDayOffset; i++) {
      list.push(null);
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const att = attendance.find((a) => String(a.attendance_date || a.date || '').slice(0, 10) === dateStr);
      const hol = holidays.find((h) => String(h.date || h.holiday_date || '').slice(0, 10) === dateStr);
      const lv = leaves.find((l) => {
        const f = String(l.from_date || l.fromDate || '').slice(0, 10);
        const t = String(l.to_date || l.toDate || '').slice(0, 10);
        return l.status === 'Approved' && f && t && dateStr >= f && dateStr <= t;
      });
      const weekday = new Date(year, month, d).getDay();

      let status = '-';
      if (att) {
        const st = String(att.attendance_type || att.status || '');
        const hrs = parseFloat(String(att.total_hours || att.workHours || '0')) || 0;
        status = hrs > 8 ? 'OT' : st === 'Late' ? 'L' : 'P';
      } else if (lv) {
        status = 'LV';
      } else if (hol) {
        status = 'H';
      } else if (weekday === 0 || weekday === 6) {
        status = 'W';
      }
      list.push({ day: d, status });
    }
    return list;
  }, [attendance, holidays, leaves, year, month, daysInMonth, firstDayOffset]);

  const getColors = (s: string) => {
    if (isDark) {
      if (s === 'P') return { bg: '#064E3B', fg: '#6EE7B7' };
      if (s === 'OT') return { bg: '#1E293B', fg: '#93C5FD' };
      if (s === 'LV') return { bg: '#450A0A', fg: '#FCA5A5' };
      if (s === 'L') return { bg: '#451A03', fg: '#FCD34D' };
      if (s === 'H') return { bg: '#2E1065', fg: '#C4B5FD' };
      if (s === 'W') return { bg: '#1E293B', fg: '#94A3B8' };
      return { bg: '#0F172A', fg: '#E2E8F0' };
    }
    if (s === 'P') return { bg: colors.successLight, fg: colors.success };
    if (s === 'OT') return { bg: colors.primaryLight, fg: colors.primary };
    if (s === 'LV') return { bg: colors.dangerLight, fg: colors.danger };
    if (s === 'L') return { bg: colors.warningLight, fg: colors.warning };
    if (s === 'H') return { bg: colors.purpleLight, fg: colors.purple };
    if (s === 'W') return { bg: colors.surfaceAlt, fg: colors.textMuted };
    return { bg: '#F8FAFC', fg: colors.textSecondary };
  };

  const monthStats = useMemo(() => {
    const vals = days.filter(Boolean) as { day: number; status: string }[];
    return {
      present: vals.filter((v) => v.status === 'P' || v.status === 'OT').length,
      late: vals.filter((v) => v.status === 'L').length,
      leave: vals.filter((v) => v.status === 'LV').length,
      holiday: vals.filter((v) => v.status === 'H').length,
    };
  }, [days]);

  const selectedInfo = useMemo(() => {
    if (selectedDay === null) return null;
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(selectedDay).padStart(2, '0')}`;
    const att = attendance.find((a) => String(a.attendance_date || a.date || '').slice(0, 10) === dateStr);
    const hol = holidays.find((h) => String(h.date || h.holiday_date || '').slice(0, 10) === dateStr);
    const lv = leaves.find((l) => {
      const f = String(l.from_date || l.fromDate || '').slice(0, 10);
      const t = String(l.to_date || l.toDate || '').slice(0, 10);
      return l.status === 'Approved' && f && t && dateStr >= f && dateStr <= t;
    });
    const weekday = new Date(year, month, selectedDay).getDay();
    const status = att
      ? (parseFloat(String(att.total_hours || att.workHours || '0')) || 0) > 8
        ? 'OT'
        : String(att.attendance_type || att.status || '') === 'Late'
          ? 'L'
          : 'P'
      : lv
        ? 'LV'
        : hol
          ? 'H'
          : weekday === 0 || weekday === 6
            ? 'W'
            : '-';

    let title = 'No attendance record';
    let subtitle = 'No punch or leave record found for this day.';
    if (att) {
      const st = att.attendance_type || att.status || 'Present';
      title = st === 'Late' ? 'Late arrival' : status === 'OT' ? 'Present (Overtime)' : 'Present';
      subtitle = `${st} • ${att.workMode || att.work_mode || 'Office'}`;
    } else if (lv) {
      title = 'On Leave';
      subtitle = lv.leave_type || lv.leaveType || 'Approved leave';
    } else if (hol) {
      title = 'Holiday';
      subtitle = hol.name || hol.holiday_name || hol.title || 'Holiday';
    } else if (weekday === 0 || weekday === 6) {
      title = 'Weekly Off';
      subtitle = 'Weekend';
    }

    return {
      dateStr,
      status,
      title,
      subtitle,
      checkIn: att?.checkIn || att?.check_in || '—',
      checkOut: att?.checkOut || att?.check_out || '—',
      hours: att?.total_hours || att?.workHours || att?.work_hours || '—',
      mode: att?.workMode || att?.work_mode || (lv ? 'Leave' : hol ? 'Holiday' : weekday === 0 || weekday === 6 ? 'Week Off' : '—'),
    };
  }, [selectedDay, year, month, attendance, holidays, leaves]);

  const legend = [
    { key: 'P', label: 'Present' },
    { key: 'L', label: 'Late' },
    { key: 'OT', label: 'Overtime' },
    { key: 'LV', label: 'Leave' },
    { key: 'H', label: 'Holiday' },
    { key: 'W', label: 'Weekoff' },
  ];

  const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

  return (
    <ScreenShell
      title="Monthly Calendar"
      subtitle={`${monthLabel} attendance grid`}
      onBack={onBack}
    >
      <Card style={{ ...styles.heroCard, ...(isDark ? { backgroundColor: '#0F172A', borderColor: '#1E293B' } : {}) }}>
        <View style={styles.heroTop}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.heroEyebrow, isDark && { color: '#93C5FD' }]}>MONTHLY ATTENDANCE</Text>
            <Text style={[styles.heroTitle, isDark && { color: '#F8FAFC' }]}>{monthLabel}</Text>
            <Text style={[styles.heroSub, isDark && { color: '#94A3B8' }]}>Tap a date to view day details</Text>
          </View>
          <View style={[styles.heroIcon, isDark && { backgroundColor: '#172554' }]}>
            <Ionicons name="calendar-outline" size={22} color={isDark ? '#93C5FD' : colors.primary} />
          </View>
        </View>
        <View style={styles.statsRow}>
          {[
            { label: 'Present', value: monthStats.present, color: '#059669' },
            { label: 'Late', value: monthStats.late, color: '#D97706' },
            { label: 'Leave', value: monthStats.leave, color: '#DC2626' },
            { label: 'Holiday', value: monthStats.holiday, color: '#7C3AED' },
          ].map((s) => (
            <View key={s.label} style={[styles.statItem, isDark && { backgroundColor: '#111C30', borderColor: '#24324A' }]}>
              <Text style={[styles.statValue, { color: s.color }]}>{s.value}</Text>
              <Text style={[styles.statLabel, isDark && { color: '#94A3B8' }]}>{s.label}</Text>
            </View>
          ))}
        </View>
      </Card>

      <Card style={{ ...styles.gridCard, ...(isDark ? { backgroundColor: '#0F172A', borderColor: '#1E293B' } : {}) }}>
        <View style={styles.monthBar}>
          <TouchableOpacity
            onPress={() => setMonthOffset((m) => m - 1)}
            style={[styles.monthBtn, isDark && { backgroundColor: '#1E293B', borderColor: '#334155' }]}
            activeOpacity={0.75}
          >
            <Ionicons name="chevron-back" size={18} color={isDark ? '#E2E8F0' : colors.navy} />
          </TouchableOpacity>
          <View style={styles.monthCenter}>
            <Text style={[styles.monthTitle, isDark && { color: '#F8FAFC' }]}>{monthLabel}</Text>
            <Text style={[styles.monthHint, isDark && { color: '#94A3B8' }]}>{daysInMonth} days</Text>
          </View>
          <TouchableOpacity
            onPress={() => setMonthOffset((m) => m + 1)}
            style={[styles.monthBtn, isDark && { backgroundColor: '#1E293B', borderColor: '#334155' }]}
            activeOpacity={0.75}
          >
            <Ionicons name="chevron-forward" size={18} color={isDark ? '#E2E8F0' : colors.navy} />
          </TouchableOpacity>
        </View>

        <View style={styles.legendRow}>
          {legend.map((item) => {
            const c = getColors(item.key);
            return (
              <View key={item.key} style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: c.fg }]} />
                <Text style={[styles.legendText, isDark && { color: '#94A3B8' }]}>{item.label}</Text>
              </View>
            );
          })}
        </View>

        {loading ? (
          <View style={styles.center}>
            <ActivityIndicator size="small" color={colors.primary} />
            <Text style={[styles.loadingText, isDark && { color: '#94A3B8' }]}>Loading calendar...</Text>
          </View>
        ) : (
          <View>
            <View style={styles.weekRow}>
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((w) => (
                <Text key={w} variant="labelSmall" style={[styles.weekLabel, isDark && { color: '#94A3B8' }]}>
                  {w}
                </Text>
              ))}
            </View>
            <View style={styles.grid}>
              {days.map((d, idx) => {
                if (!d) {
                  return <View key={`empty-${idx}`} style={styles.cellWrap} />;
                }
                const c = getColors(d.status);
                const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d.day).padStart(2, '0')}`;
                const isToday = dateStr === todayStr;
                const isSelected = selectedDay === d.day;
                return (
                  <TouchableOpacity
                    key={d.day}
                    style={styles.cellWrap}
                    onPress={() => setSelectedDay(d.day)}
                    activeOpacity={0.75}
                  >
                    <View
                      style={[
                        styles.cell,
                        { backgroundColor: c.bg, borderColor: isDark ? 'transparent' : 'rgba(15,23,42,0.03)' },
                        isToday && !isSelected && { borderColor: isDark ? '#60A5FA' : colors.primary, borderWidth: 1.5 },
                        isSelected && styles.cellSelected,
                        isSelected && (isDark ? { borderColor: '#93C5FD', backgroundColor: c.bg } : null),
                      ]}
                    >
                      <Text style={[styles.dayNum, { color: c.fg }]}>{d.day}</Text>
                      <Text style={[styles.dayStatus, { color: c.fg }]}>{d.status}</Text>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        )}
      </Card>

      {selectedInfo ? (
        <Card style={{ ...styles.detailCard, ...(isDark ? { backgroundColor: '#0F172A', borderColor: '#1E293B' } : {}) }}>
          <View style={styles.detailTop}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.detailDate, isDark && { color: '#F8FAFC' }]}>
                {String(selectedDay).padStart(2, '0')} {monthLabel}
              </Text>
              <Text style={[styles.detailSub, isDark && { color: '#94A3B8' }]}>{selectedInfo.subtitle}</Text>
            </View>
            <View style={[styles.detailBadge, { backgroundColor: getColors(selectedInfo.status).bg }]}>
              <Text style={[styles.detailBadgeText, { color: getColors(selectedInfo.status).fg }]}>
                {selectedInfo.title}
              </Text>
            </View>
          </View>

          <View style={[styles.detailGrid, isDark && { backgroundColor: '#111C30', borderColor: '#24324A' }]}>
            <View style={styles.detailItem}>
              <Text style={[styles.detailLabel, isDark && { color: '#94A3B8' }]}>Check In</Text>
              <Text style={[styles.detailValue, isDark && { color: '#E2E8F0' }]}>{selectedInfo.checkIn}</Text>
            </View>
            <View style={[styles.detailDivider, isDark && { backgroundColor: '#24324A' }]} />
            <View style={styles.detailItem}>
              <Text style={[styles.detailLabel, isDark && { color: '#94A3B8' }]}>Check Out</Text>
              <Text style={[styles.detailValue, isDark && { color: '#E2E8F0' }]}>{selectedInfo.checkOut}</Text>
            </View>
            <View style={[styles.detailDivider, isDark && { backgroundColor: '#24324A' }]} />
            <View style={styles.detailItem}>
              <Text style={[styles.detailLabel, isDark && { color: '#94A3B8' }]}>Hours</Text>
              <Text style={[styles.detailValue, { color: isDark ? '#93C5FD' : colors.primary }]}>{selectedInfo.hours}</Text>
            </View>
          </View>

          <View style={styles.detailFooter}>
            <Ionicons name="information-circle-outline" size={14} color={isDark ? '#94A3B8' : colors.textMuted} />
            <Text style={[styles.detailFooterText, isDark && { color: '#94A3B8' }]}>Mode: {selectedInfo.mode}</Text>
          </View>
        </Card>
      ) : null}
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
  statsRow: { flexDirection: 'row', gap: 8 },
  statItem: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 12,
    borderRadius: 14,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 3,
  },
  statValue: { fontSize: 20, fontWeight: '900' },
  statLabel: { color: colors.textSecondary, fontSize: 10, fontWeight: '700' },

  gridCard: { padding: 16, borderRadius: 22 },
  monthBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  monthBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  monthCenter: { alignItems: 'center' },
  monthTitle: { fontWeight: '900', color: colors.navy, fontSize: 17 },
  monthHint: { color: colors.textMuted, fontSize: 11, marginTop: 2, fontWeight: '600' },
  legendRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 14 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  legendDot: { width: 8, height: 8, borderRadius: 4 },
  legendText: { color: colors.textSecondary, fontSize: 10, fontWeight: '700' },
  center: { paddingVertical: 28, alignItems: 'center', gap: 10 },
  loadingText: { color: colors.textSecondary, fontSize: 13, fontWeight: '600' },
  weekRow: { flexDirection: 'row', marginBottom: 8 },
  weekLabel: { width: '14.28%', textAlign: 'center', color: colors.textMuted, fontWeight: '800', fontSize: 11 },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  cellWrap: { width: '14.28%', padding: 3 },
  cell: {
    aspectRatio: 1,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    gap: 1,
  },
  cellSelected: {
    borderWidth: 2,
    borderColor: colors.primary,
    shadowColor: '#2563EB',
    shadowOpacity: 0.15,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  dayNum: { fontWeight: '800', fontSize: 14 },
  dayStatus: { fontSize: 9, fontWeight: '800' },

  detailCard: { gap: 14, padding: 16, borderRadius: 20 },
  detailTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 },
  detailDate: { color: colors.navy, fontSize: 18, fontWeight: '900' },
  detailSub: { color: colors.textSecondary, fontSize: 12, marginTop: 4, fontWeight: '600' },
  detailBadge: { paddingHorizontal: 10, paddingVertical: 7, borderRadius: 999, maxWidth: '52%' },
  detailBadgeText: { fontSize: 11, fontWeight: '800' },
  detailGrid: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#EDF2F7',
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 10,
  },
  detailItem: { flex: 1, gap: 4 },
  detailLabel: { color: colors.textMuted, fontSize: 10, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.3 },
  detailValue: { color: colors.text, fontSize: 13, fontWeight: '800' },
  detailDivider: { width: 1, height: 28, backgroundColor: '#E2E8F0', marginHorizontal: 8 },
  detailFooter: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  detailFooterText: { color: colors.textMuted, fontSize: 12, fontWeight: '600' },
});
