import React, { useEffect, useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, Button, Chip, Text } from 'react-native-paper';
import { Card, ScreenShell } from '../../components/AppUI';
import { colors, radius } from '../../theme/tokens';
import { useDarkOverrides } from '../../theme/darkStyles';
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
  const dk = useDarkOverrides();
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

  return (
    <ScreenShell title="Timesheet" subtitle="Billable & non-billable work logs" onBack={onBack}>
      {loading ? (
        <View style={styles.centerBox}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.mutedText, dk.muted]}>Loading timesheet...</Text>
        </View>
      ) : error ? (
        <Card style={styles.emptyCard}>
          <Ionicons name="alert-circle-outline" size={32} color={colors.danger} />
          <Text style={[styles.errorText, dk.danger]}>{error}</Text>
        </Card>
      ) : (
        <>
          <View style={styles.statsRow}>
            <Card style={styles.statCard}>
              <Text variant="headlineSmall" style={[styles.statVal, { color: colors.primary }]}>
                {totalHours.toFixed(1)}h
              </Text>
              <Text variant="labelSmall" style={[styles.statLabel, dk.muted]}>
                Total Logged
              </Text>
            </Card>
            <Card style={styles.statCard}>
              <Text variant="headlineSmall" style={[styles.statVal, { color: colors.success }]}>
                {billableHours.toFixed(1)}h
              </Text>
              <Text variant="labelSmall" style={[styles.statLabel, dk.muted]}>
                Billable
              </Text>
            </Card>
          </View>

          <Button
            mode="contained"
            icon="plus"
            onPress={() => onNavigate?.('Add Work Log')}
            style={styles.addBtn}
          >
            Add Work Log
          </Button>

          {logs.length === 0 ? (
            <Card style={styles.emptyCard}>
              <Ionicons name="timer-outline" size={36} color={colors.textMuted} />
              <Text style={[styles.mutedText, dk.muted]}>No work logs found.</Text>
            </Card>
          ) : (
            logs.map((log, index) => {
              const project = log.projectName || log.project || 'Project';
              const task = log.taskTitle || log.task || 'Work Log';
              const hrs = parseHours(log.hours);

              return (
                <Card key={log.id || `${project}-${index}`} style={styles.card}>
                  <View style={styles.rowBetween}>
                    <View style={{ flex: 1 }}>
                      <Text variant="titleSmall" style={[styles.title, dk.text]}>
                        {task}
                      </Text>
                      <Text variant="bodySmall" style={[styles.meta, dk.muted]}>
                        {project}
                        {log.date ? ` • ${log.date}` : ''}
                      </Text>
                    </View>
                    <View style={styles.rightCol}>
                      <Text variant="titleMedium" style={[styles.hours, dk.primary]}>
                        {hrs.toFixed(1)}h
                      </Text>
                      <Chip
                        compact
                        style={[
                          styles.chip,
                          { backgroundColor: log.billable ? '#ECFDF5' : '#F1F5F9' },
                        ]}
                        textStyle={{
                          fontSize: 11,
                          color: log.billable ? '#059669' : colors.textMuted,
                        }}
                      >
                        {log.billable ? 'Billable' : 'Non-Billable'}
                      </Chip>
                    </View>
                  </View>
                </Card>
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
  emptyCard: {
    alignItems: 'center',
    paddingVertical: 32,
    gap: 8,
    borderRadius: radius.lg,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 14,
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 14,
    borderRadius: radius.lg,
  },
  statVal: {
    fontWeight: '700',
  },
  statLabel: {
    color: colors.textMuted,
    marginTop: 2,
  },
  addBtn: {
    marginBottom: 14,
    borderRadius: radius.md,
  },
  card: {
    marginBottom: 10,
    borderRadius: radius.lg,
    padding: 14,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  title: {
    color: colors.text,
    fontWeight: '700',
  },
  meta: {
    color: colors.textMuted,
    marginTop: 3,
  },
  rightCol: {
    alignItems: 'flex-end',
    gap: 4,
  },
  hours: {
    color: colors.primary,
    fontWeight: '700',
  },
  chip: {
    borderRadius: radius.sm,
  },
  mutedText: {
    color: colors.textMuted,
    textAlign: 'center',
  },
  errorText: {
    color: colors.danger,
    textAlign: 'center',
  },
});
