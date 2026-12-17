import React, { useEffect, useMemo, useState } from 'react';
import { Platform, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, Chip, Text } from 'react-native-paper';
import { Card, ScreenShell } from '../../components/AppUI';
import { colors, radius } from '../../theme/tokens';
import { useAppTheme } from '../../context/ThemeContext';
import { useDarkOverrides } from '../../theme/darkStyles';
import { apiClient, getEmployeeCode } from '../../config/api';

export default function MonthlyAttendanceCalendarScreen({ onBack }: { onBack?: () => void }) {
  const empCode = getEmployeeCode();
  const { isDark } = useAppTheme();
  const dk = useDarkOverrides();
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

  return (
    <ScreenShell
      title="Monthly Calendar"
      subtitle={`${monthLabel} attendance grid`}
      onBack={onBack}
    >
      <Card style={styles.legendCard}>
        <View style={styles.legendRow}>
          <Chip compact style={{ backgroundColor: isDark ? '#064E3B' : colors.successLight }} textStyle={{ color: isDark ? '#6EE7B7' : colors.success, fontSize: 11, fontWeight: '700' }}>
            P: Present
          </Chip>
          <Chip compact style={{ backgroundColor: isDark ? '#451A03' : colors.warningLight }} textStyle={{ color: isDark ? '#FCD34D' : colors.warning, fontSize: 11, fontWeight: '700' }}>
            L: Late
          </Chip>
          <Chip compact style={{ backgroundColor: isDark ? '#2E1065' : colors.purpleLight }} textStyle={{ color: isDark ? '#C4B5FD' : colors.purple, fontSize: 11, fontWeight: '700' }}>
            H: Holiday
          </Chip>
          <Chip compact style={{ backgroundColor: isDark ? '#1E293B' : colors.surfaceAlt }} textStyle={{ color: isDark ? '#94A3B8' : colors.textMuted, fontSize: 11, fontWeight: '700' }}>
            W: Weekoff
          </Chip>
        </View>
      </Card>

      <Card style={styles.gridCard}>
        <View style={styles.monthBar}>
          <TouchableOpacity
            onPress={() => setMonthOffset((m) => m - 1)}
            style={[styles.monthBtn, dk.soft && { backgroundColor: '#1E293B', borderColor: '#334155' }]}
            activeOpacity={0.75}
          >
            <Ionicons name="chevron-back" size={18} color={isDark ? '#E2E8F0' : colors.navy} />
          </TouchableOpacity>
          <Text variant="titleMedium" style={[styles.monthTitle, dk.text]}>
            {monthLabel}
          </Text>
          <TouchableOpacity
            onPress={() => setMonthOffset((m) => m + 1)}
            style={[styles.monthBtn, dk.soft && { backgroundColor: '#1E293B', borderColor: '#334155' }]}
            activeOpacity={0.75}
          >
            <Ionicons name="chevron-forward" size={18} color={isDark ? '#E2E8F0' : colors.navy} />
          </TouchableOpacity>
        </View>

        {loading ? (
          <View style={styles.center}>
            <ActivityIndicator size="small" color={colors.primary} />
          </View>
        ) : (
          <View>
            <View style={styles.weekRow}>
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((w) => (
                <Text key={w} variant="labelSmall" style={[styles.weekLabel, dk.muted]}>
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
                        { backgroundColor: c.bg },
                        selectedDay === d.day && styles.cellSelected,
                        selectedDay === d.day && dk.soft && { borderColor: '#93C5FD' },
                      ]}
                    >
                      <Text variant="titleSmall" style={[styles.dayNum, { color: c.fg }]}>
                        {d.day}
                      </Text>
                      <Text variant="labelSmall" style={[styles.dayStatus, { color: c.fg }]}>
                        {d.status}
                      </Text>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        )}
      </Card>

      {selectedDay !== null ? (() => {
        const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(selectedDay).padStart(2, '0')}`;
        const att = attendance.find((a) => String(a.attendance_date || a.date || '').slice(0, 10) === dateStr);
        const hol = holidays.find((h) => String(h.date || h.holiday_date || '').slice(0, 10) === dateStr);
        const weekday = new Date(year, month, selectedDay).getDay();
        const label = att
          ? `${att.attendance_type || att.status || 'Present'} • In: ${att.checkIn || att.check_in || '—'} → Out: ${att.checkOut || att.check_out || '—'}`
          : hol
          ? `Holiday: ${hol.name || hol.holiday_name || hol.title || 'Holiday'}`
          : weekday === 0 || weekday === 6
          ? 'Weekly Off (Weekend)'
          : 'No attendance record';

        return (
          <Card style={styles.detailCard}>
            <Text variant="titleSmall" style={[styles.monthTitle, dk.text]}>
              {String(selectedDay).padStart(2, '0')} {monthLabel}
            </Text>
            <Text variant="bodySmall" style={[dk.muted, { fontWeight: '600' }]}>
              {label}
            </Text>
          </Card>
        );
      })() : null}
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  legendCard: { paddingVertical: 12 },
  legendRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  gridCard: { padding: 14 },
  monthBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  monthBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  monthTitle: { fontWeight: '900', color: colors.navy },
  center: { paddingVertical: 28, alignItems: 'center' },
  weekRow: { flexDirection: 'row', marginBottom: 6 },
  weekLabel: { width: '14.28%', textAlign: 'center', color: colors.textMuted, fontWeight: '800' },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  cellWrap: { width: '14.28%', padding: 3 },
  cell: {
    aspectRatio: 1,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cellSelected: {
    borderWidth: 2,
    borderColor: colors.primary,
  },
  detailCard: { gap: 4, paddingVertical: 12 },
  dayNum: { fontWeight: '800' },
  dayStatus: { fontSize: 10, fontWeight: '800' },
});
