import React, { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, Button, Text } from 'react-native-paper';
import { Card, ScreenShell } from '../../components/AppUI';
import { colors, radius } from '../../theme/tokens';
import { useAppTheme } from '../../context/ThemeContext';
import { apiClient } from '../../config/api';

interface TimesheetLog {
  id?: string;
  project?: string;
  projectName?: string;
  task?: string;
  taskTitle?: string;
  hours?: number | string;
  billable?: boolean;
  date?: string;
}

export default function TimesheetScreen({
  onBack,
  onNavigate,
}: {
  onBack?: () => void;
  onNavigate?: (s: string) => void;
}) {
  const { isDark } = useAppTheme();
  const [logs, setLogs] = useState<TimesheetLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    const loadTimesheets = async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await apiClient.get('/timesheets');
        const json = res.data;
        const list: TimesheetLog[] = Array.isArray(json?.data)
          ? json.data
          : Array.isArray(json?.timesheets)
            ? json.timesheets
            : Array.isArray(json)
              ? json
              : [];

        if (active) {
          setLogs(list);
        }
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : 'Failed to load timesheet');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadTimesheets();
    return () => {
      active = false;
    };
  }, []);

  const parseHours = (val: number | string | undefined) => {
    if (typeof val === 'number') return val;
    if (typeof val === 'string') {
      const n = parseFloat(val.replace(/[^\d.]/g, ''));
      return Number.isNaN(n) ? 0 : n;
    }
    return 0;
  };

  const totalHours = logs.reduce((sum, l) => sum + parseHours(l.hours), 0);
  const billableHours = logs
    .filter((l) => Boolean(l.billable))
    .reduce((sum, l) => sum + parseHours(l.hours), 0);
  const nonBillableHours = Math.max(0, totalHours - billableHours);

  return (
    <ScreenShell title="Timesheet" subtitle="Billable & non-billable work logs" onBack={onBack}>
      {loading ? (
        <View style={styles.centerBox}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.mutedText, isDark && { color: '#94A3B8' }]}>Loading timesheet...</Text>
        </View>
      ) : error ? (
        <Card style={{ ...styles.emptyCard, ...(isDark ? { backgroundColor: '#0F172A', borderColor: '#1E293B' } : {}) }}>
          <View style={[styles.emptyIcon, { backgroundColor: isDark ? '#3A1212' : '#FEF2F2' }]}>
            <Ionicons name="alert-circle-outline" size={28} color={colors.danger} />
          </View>
          <Text style={[styles.emptyTitle, isDark && { color: '#F1F5F9' }]}>Could not load timesheet</Text>
          <Text style={[styles.mutedText, isDark && { color: '#94A3B8' }]}>{error}</Text>
        </Card>
      ) : (
        <>
          <Card style={{ ...styles.heroCard, ...(isDark ? { backgroundColor: '#0F172A', borderColor: '#1E293B' } : {}) }}>
            <View style={styles.heroTop}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.heroEyebrow, isDark && { color: '#93C5FD' }]}>WORK LOG SUMMARY</Text>
                <Text style={[styles.heroTitle, isDark && { color: '#F8FAFC' }]}>Your timesheet</Text>
                <Text style={[styles.heroSub, isDark && { color: '#94A3B8' }]}>
                  {logs.length} log{logs.length === 1 ? '' : 's'} tracked
                </Text>
              </View>
              <View style={[styles.heroIcon, isDark && { backgroundColor: '#172554' }]}>
                <Ionicons name="timer-outline" size={22} color={isDark ? '#93C5FD' : colors.primary} />
              </View>
            </View>

            <View style={styles.statsRow}>
              <View style={[styles.statCard, isDark && { backgroundColor: '#111C30', borderColor: '#24324A' }]}>
                <View style={[styles.statIcon, { backgroundColor: isDark ? '#172554' : '#EFF6FF' }]}>
                  <Ionicons name="time-outline" size={16} color={isDark ? '#93C5FD' : colors.primary} />
                </View>
                <Text style={[styles.statVal, { color: isDark ? '#F8FAFC' : colors.primary }]}>{totalHours.toFixed(1)}h</Text>
                <Text style={[styles.statLabel, isDark && { color: '#94A3B8' }]}>Total Logged</Text>
              </View>
              <View style={[styles.statCard, isDark && { backgroundColor: '#111C30', borderColor: '#24324A' }]}>
                <View style={[styles.statIcon, { backgroundColor: isDark ? '#052E2B' : '#ECFDF5' }]}>
                  <Ionicons name="cash-outline" size={16} color={isDark ? '#6EE7B7' : '#059669'} />
                </View>
                <Text style={[styles.statVal, { color: '#059669' }]}>{billableHours.toFixed(1)}h</Text>
                <Text style={[styles.statLabel, isDark && { color: '#94A3B8' }]}>Billable</Text>
              </View>
              <View style={[styles.statCard, isDark && { backgroundColor: '#111C30', borderColor: '#24324A' }]}>
                <View style={[styles.statIcon, { backgroundColor: isDark ? '#1E293B' : '#F8FAFC' }]}>
                  <Ionicons name="remove-circle-outline" size={16} color={isDark ? '#CBD5E1' : '#64748B'} />
                </View>
                <Text style={[styles.statVal, { color: isDark ? '#CBD5E1' : '#64748B' }]}>{nonBillableHours.toFixed(1)}h</Text>
                <Text style={[styles.statLabel, isDark && { color: '#94A3B8' }]}>Non-Billable</Text>
              </View>
            </View>
          </Card>

          <Button
            mode="contained"
            icon="plus"
            onPress={() => onNavigate?.('Add Work Log')}
            style={styles.addBtn}
            contentStyle={styles.addBtnContent}
            labelStyle={styles.addBtnLabel}
          >
            Add Work Log
          </Button>

          <View style={styles.listHeader}>
            <Text style={[styles.listTitle, isDark && { color: '#F1F5F9' }]}>Recent Logs</Text>
            <Text style={[styles.listCount, isDark && { color: '#94A3B8' }]}>{logs.length} entries</Text>
          </View>

          {logs.length === 0 ? (
            <Card style={{ ...styles.emptyCard, ...(isDark ? { backgroundColor: '#0F172A', borderColor: '#1E293B' } : {}) }}>
              <View style={[styles.emptyIcon, isDark && { backgroundColor: '#1E293B' }]}>
                <Ionicons name="timer-outline" size={28} color={isDark ? '#93C5FD' : colors.primary} />
              </View>
              <Text style={[styles.emptyTitle, isDark && { color: '#F1F5F9' }]}>No work logs found</Text>
              <Text style={[styles.mutedText, isDark && { color: '#94A3B8' }]}>Add your first work log to start tracking time.</Text>
            </Card>
          ) : (
            logs.map((log, index) => {
              const project = log.projectName || log.project || 'Project';
              const task = log.taskTitle || log.task || 'Work Log';
              const hrs = parseHours(log.hours);
              const isBillable = Boolean(log.billable);

              return (
                <View
                  key={log.id || `${project}-${index}`}
                  style={[styles.logCard, isDark && { backgroundColor: '#0F172A', borderColor: '#1E293B' }]}
                >
                  <View style={[styles.logAccent, { backgroundColor: isBillable ? '#059669' : '#64748B' }]} />
                  <View style={styles.logMain}>
                    <View style={styles.rowBetween}>
                      <View style={styles.logTitleWrap}>
                        <View style={[styles.logIcon, { backgroundColor: isDark ? (isBillable ? '#052E2B' : '#1E293B') : (isBillable ? '#ECFDF5' : '#F8FAFC') }]}>
                          <Ionicons
                            name={isBillable ? 'briefcase-outline' : 'document-text-outline'}
                            size={16}
                            color={isBillable ? (isDark ? '#6EE7B7' : '#059669') : (isDark ? '#94A3B8' : '#64748B')}
                          />
                        </View>
                        <View style={{ flex: 1 }}>
                          <Text style={[styles.title, isDark && { color: '#F1F5F9' }]} numberOfLines={2}>{task}</Text>
                          <Text style={[styles.meta, isDark && { color: '#94A3B8' }]} numberOfLines={1}>
                            {project}{log.date ? ` • ${String(log.date).slice(0, 10)}` : ''}
                          </Text>
                        </View>
                      </View>
                      <View style={styles.rightCol}>
                        <Text style={[styles.hours, isDark && { color: '#93C5FD' }]}>{hrs.toFixed(1)}h</Text>
                        <View
                          style={[
                            styles.billBadge,
                            isBillable
                              ? { backgroundColor: isDark ? '#052E2B' : '#ECFDF5', borderColor: isDark ? '#134E4A' : '#A7F3D0' }
                              : { backgroundColor: isDark ? '#1E293B' : '#F8FAFC', borderColor: isDark ? '#334155' : '#E2E8F0' },
                          ]}
                        >
                          <Text style={[styles.billBadgeText, { color: isBillable ? (isDark ? '#6EE7B7' : '#059669') : (isDark ? '#CBD5E1' : colors.textMuted) }]}>
                            {isBillable ? 'Billable' : 'Non-Billable'}
                          </Text>
                        </View>
                      </View>
                    </View>
                  </View>
                </View>
              );
            })
          )}
        </>
      )}
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  centerBox: {
    paddingVertical: 48,
    alignItems: 'center',
    gap: 10,
  },
  heroCard: { padding: 18, borderRadius: 22, gap: 16 },
  heroTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 },
  heroEyebrow: { color: colors.primary, fontSize: 11, fontWeight: '800', letterSpacing: 0.8 },
  heroTitle: { color: colors.navy, fontSize: 22, fontWeight: '900', marginTop: 6, letterSpacing: -0.4 },
  heroSub: { color: colors.textSecondary, fontSize: 12, marginTop: 4, fontWeight: '600' },
  heroIcon: { width: 46, height: 46, borderRadius: 15, backgroundColor: '#EFF6FF', alignItems: 'center', justifyContent: 'center' },

  statsRow: { flexDirection: 'row', gap: 10 },
  statCard: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 8,
    borderRadius: 16,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 4,
  },
  statIcon: { width: 32, height: 32, borderRadius: 10, alignItems: 'center', justifyContent: 'center', marginBottom: 2 },
  statVal: { fontWeight: '900', fontSize: 20 },
  statLabel: { color: colors.textMuted, fontSize: 10, fontWeight: '700', textAlign: 'center' },

  addBtn: { borderRadius: 14 },
  addBtnContent: { height: 50 },
  addBtnLabel: { fontSize: 14, fontWeight: '800' },

  listHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 2 },
  listTitle: { color: colors.navy, fontSize: 16, fontWeight: '900' },
  listCount: { color: colors.textSecondary, fontSize: 12, fontWeight: '700' },

  emptyCard: { alignItems: 'center', paddingVertical: 30, gap: 8, borderRadius: 20 },
  emptyIcon: { width: 58, height: 58, borderRadius: 18, backgroundColor: '#EFF6FF', alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  emptyTitle: { color: colors.navy, fontSize: 16, fontWeight: '800' },

  logCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    flexDirection: 'row',
    overflow: 'hidden',
  },
  logAccent: { width: 5 },
  logMain: { flex: 1, padding: 14 },
  rowBetween: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 },
  logTitleWrap: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, flex: 1 },
  logIcon: { width: 36, height: 36, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginTop: 1 },
  title: { color: colors.text, fontWeight: '800', fontSize: 14, lineHeight: 20 },
  meta: { color: colors.textMuted, marginTop: 4, fontSize: 12, fontWeight: '500' },
  rightCol: { alignItems: 'flex-end', gap: 8 },
  hours: { color: colors.primary, fontWeight: '900', fontSize: 18 },
  billBadge: { paddingHorizontal: 9, paddingVertical: 5, borderRadius: 999, borderWidth: 1 },
  billBadgeText: { fontSize: 10, fontWeight: '800' },

  mutedText: { color: colors.textMuted, textAlign: 'center', fontSize: 13, lineHeight: 19 },
});