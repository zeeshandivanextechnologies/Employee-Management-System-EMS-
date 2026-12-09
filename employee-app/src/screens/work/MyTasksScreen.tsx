import React, { useEffect, useState } from 'react';
import { Platform, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, Chip, SegmentedButtons, Surface, Text } from 'react-native-paper';
import { Card, ScreenShell } from '../../components/AppUI';
import { colors, radius } from '../../theme/tokens';
import { translateTitle, useAppLang } from '../../theme/i18n';

const BASE_URL =
  Platform.OS === 'web' ? 'http://localhost:5000/api/v1' : 'http://192.168.1.8:5000/api/v1';

interface TaskItem {
  id: string;
  title?: string;
  taskTitle?: string;
  sprint?: string;
  projectName?: string;
  priority?: string;
  status?: string;
  dueDate?: string;
}

function getStatusStyle(status?: string) {
  const s = (status || '').toLowerCase();
  if (s === 'done' || s === 'completed') {
    return { bg: '#ECFDF5', fg: '#059669' };
  }
  if (s.includes('progress')) {
    return { bg: '#EFF6FF', fg: colors.primary };
  }
  return { bg: '#FFFBEB', fg: '#D97706' };
}

export default function MyTasksScreen({
  onBack,
  onNavigate,
}: {
  onBack?: () => void;
  onNavigate?: (s: string) => void;
}) {
  const lang = useAppLang();
  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [filter, setFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    const loadTasks = async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await fetch(`${BASE_URL}/tasks`);
        const json = await res.json();
        const list: TaskItem[] = Array.isArray(json?.data)
          ? json.data
          : Array.isArray(json?.tasks)
            ? json.tasks
            : Array.isArray(json)
              ? json
              : [];

        if (active) {
          setTasks(list);
        }
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : 'Failed to load tasks');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadTasks();
    return () => {
      active = false;
    };
  }, []);

  const completedCount = tasks.filter((t) => {
    const s = (t.status || '').toLowerCase();
    return s === 'done' || s === 'completed';
  }).length;
  const activeCount = tasks.filter((t) => (t.status || '').toLowerCase().includes('progress')).length;
  const pendingCount = tasks.length - completedCount - activeCount;

  const filtered = tasks.filter((t) => {
    if (filter === 'All') return true;
    const status = (t.status || '').toLowerCase();
    if (filter === 'Done') return status === 'done' || status === 'completed';
    if (filter === 'In Progress') return status.includes('progress');
    return status === 'pending' || status === 'todo' || (!status.includes('progress') && status !== 'done' && status !== 'completed');
  });

  return (
    <ScreenShell title="My Tasks" subtitle="Sprint tasks, bugs & daily updates" onBack={onBack}>
      <View style={styles.summaryRow}>
        <Card style={styles.summaryCard}>
          <Text variant="titleLarge" style={[styles.summaryVal, { color: colors.primary }]}>
            {tasks.length}
          </Text>
          <Text variant="labelSmall" style={styles.summaryLabel}>
            Total
          </Text>
        </Card>
        <Card style={styles.summaryCard}>
          <Text variant="titleLarge" style={[styles.summaryVal, { color: '#D97706' }]}>
            {pendingCount}
          </Text>
          <Text variant="labelSmall" style={styles.summaryLabel}>
            Pending
          </Text>
        </Card>
        <Card style={styles.summaryCard}>
          <Text variant="titleLarge" style={[styles.summaryVal, { color: colors.primary }]}>
            {activeCount}
          </Text>
          <Text variant="labelSmall" style={styles.summaryLabel}>
            Active
          </Text>
        </Card>
        <Card style={styles.summaryCard}>
          <Text variant="titleLarge" style={[styles.summaryVal, { color: '#059669' }]}>
            {completedCount}
          </Text>
          <Text variant="labelSmall" style={styles.summaryLabel}>
            Done
          </Text>
        </Card>
      </View>

      <SegmentedButtons
        value={filter}
        onValueChange={setFilter}
        style={styles.filter}
        buttons={[
          { value: 'All', label: translateTitle('All', lang) },
          { value: 'Pending', label: translateTitle('Pending', lang) },
          { value: 'In Progress', label: translateTitle('Active', lang) },
          { value: 'Done', label: translateTitle('Done', lang) },
        ]}
      />

      {loading ? (
        <View style={styles.centerBox}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.mutedText}>{translateTitle('Loading tasks...', lang)}</Text>
        </View>
      ) : error ? (
        <Card style={styles.emptyCard}>
          <Ionicons name="alert-circle-outline" size={32} color={colors.danger} />
          <Text style={styles.errorText}>{error}</Text>
        </Card>
      ) : filtered.length === 0 ? (
        <Card style={styles.emptyCard}>
          <Ionicons name="checkbox-outline" size={36} color={colors.textMuted} />
          <Text variant="titleSmall" style={styles.emptyTitle}>
            {translateTitle('No Tasks Found', lang)}
          </Text>
          <Text style={styles.mutedText}>
            No tasks match the selected filter.
          </Text>
        </Card>
      ) : (
        filtered.map((t, index) => {
          const title = t.title || t.taskTitle || `Task ${index + 1}`;
          const badge = getStatusStyle(t.status);

          return (
            <TouchableOpacity
              key={t.id || `${title}-${index}`}
              activeOpacity={0.85}
              onPress={() => {
                (globalThis as any).__emsSelectedTask = t;
                onNavigate?.('Task Details');
              }}
            >
              <Surface elevation={1} style={styles.card}>
                <View style={styles.row}>
                  <Text variant="labelSmall" style={styles.taskId}>
                    {t.id || `TSK-${index + 1}`}
                  </Text>
                  {t.status ? (
                    <Chip
                      compact
                      style={[styles.chip, { backgroundColor: badge.bg }]}
                      textStyle={[styles.chipText, { color: badge.fg }]}
                    >
                      {t.status}
                    </Chip>
                  ) : null}
                </View>

                <Text variant="titleMedium" style={styles.title}>
                  {title}
                </Text>

                <View style={styles.metaRow}>
                  {t.sprint || t.projectName ? (
                    <Text variant="bodySmall" style={styles.meta}>
                      {t.sprint || t.projectName}
                    </Text>
                  ) : null}
                  {t.priority ? (
                    <Text variant="bodySmall" style={styles.meta}>
                      • {t.priority} Priority
                    </Text>
                  ) : null}
                  {t.dueDate ? (
                    <Text variant="bodySmall" style={styles.meta}>
                      • Due {t.dueDate}
                    </Text>
                  ) : null}
                </View>
              </Surface>
            </TouchableOpacity>
          );
        })
      )}
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  summaryRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  summaryCard: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    borderRadius: radius.md,
  },
  summaryVal: {
    fontWeight: '700',
  },
  summaryLabel: {
    color: colors.textMuted,
    marginTop: 2,
  },
  filter: {
    marginBottom: 14,
  },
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
  emptyTitle: {
    color: colors.text,
    fontWeight: '700',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: radius.lg,
    padding: 16,
    marginBottom: 12,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  taskId: {
    color: colors.primary,
    fontWeight: '700',
  },
  chip: {
    borderRadius: radius.sm,
  },
  chipText: {
    fontSize: 11,
    fontWeight: '600',
  },
  title: {
    color: colors.text,
    fontWeight: '700',
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 6,
  },
  meta: {
    color: colors.textMuted,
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
