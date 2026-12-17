import React, { useEffect, useState } from 'react';
import { Platform, ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, Chip, SegmentedButtons, Surface, Text } from 'react-native-paper';
import { Card, ScreenShell } from '../../components/AppUI';
import { colors, radius } from '../../theme/tokens';
import { translateTitle, useAppLang } from '../../theme/i18n';
import { useDarkOverrides } from '../../theme/darkStyles';
import { apiClient } from '../../config/api';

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
  const dk = useDarkOverrides();
  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [viewMode, setViewMode] = useState<'list' | 'board'>('list');
  const [filter, setFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    const loadTasks = async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await apiClient.get('/tasks');
        const json = res.data;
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
      <View
        style={{
          backgroundColor: '#4F46E5',
          borderRadius: 20,
          padding: 18,
          marginBottom: 14,
          gap: 14,
          shadowColor: '#4F46E5',
          shadowOpacity: 0.25,
          shadowRadius: 12,
          shadowOffset: { width: 0, height: 6 },
          elevation: 5,
        }}
      >
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <View>
            <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: 12, fontWeight: '700', letterSpacing: 0.5 }}>
              SPRINT OVERVIEW
            </Text>
            <Text style={{ color: '#FFFFFF', fontSize: 20, fontWeight: '900', marginTop: 2 }}>
              {completedCount} of {tasks.length} Completed
            </Text>
          </View>
          <View style={{ backgroundColor: 'rgba(255,255,255,0.2)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999 }}>
            <Text style={{ color: '#FFFFFF', fontWeight: '900', fontSize: 14 }}>
              {tasks.length > 0 ? Math.round((completedCount / tasks.length) * 100) : 0}%
            </Text>
          </View>
        </View>

        <View style={{ height: 8, borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.22)', overflow: 'hidden' }}>
          <View
            style={{
              height: '100%',
              width: `${tasks.length > 0 ? Math.round((completedCount / tasks.length) * 100) : 0}%`,
              backgroundColor: '#34D399',
              borderRadius: 999,
            }}
          />
        </View>

        <View style={{ flexDirection: 'row', gap: 8 }}>
          {[
            { label: 'Total', val: tasks.length },
            { label: 'Pending', val: pendingCount },
            { label: 'Active', val: activeCount },
            { label: 'Done', val: completedCount },
          ].map((st) => (
            <View
              key={st.label}
              style={{
                flex: 1,
                backgroundColor: 'rgba(255,255,255,0.14)',
                borderRadius: 12,
                paddingVertical: 8,
                alignItems: 'center',
              }}
            >
              <Text style={{ color: '#FFFFFF', fontSize: 16, fontWeight: '900' }}>{st.val}</Text>
              <Text style={{ color: 'rgba(255,255,255,0.82)', fontSize: 10, fontWeight: '700', marginTop: 1 }}>{st.label}</Text>
            </View>
          ))}
        </View>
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
          <Text style={[styles.mutedText, dk.muted]}>{translateTitle('Loading tasks...', lang)}</Text>
        </View>
      ) : error ? (
        <Card style={styles.emptyCard}>
          <Ionicons name="alert-circle-outline" size={32} color={colors.danger} />
          <Text style={[styles.errorText, dk.danger]}>{error}</Text>
        </Card>
      ) : filtered.length === 0 ? (
        <Card style={styles.emptyCard}>
          <Ionicons name="checkbox-outline" size={36} color={colors.textMuted} />
          <Text variant="titleSmall" style={[styles.emptyTitle, dk.text]}>
            {translateTitle('No Tasks Found', lang)}
          </Text>
          <Text style={[styles.mutedText, dk.muted]}>
            No tasks match the selected filter.
          </Text>
        </Card>
      ) : viewMode === 'board' ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12, paddingVertical: 4 }}>
          {['To Do', 'In Progress', 'In Review', 'Done'].map((col) => {
            const colTasks = tasks.filter((t) => {
              const st = String(t.status || 'To Do').toLowerCase();
              if (col === 'To Do') return st.includes('todo') || st.includes('to do') || st.includes('pending') || st.includes('new');
              if (col === 'In Progress') return st.includes('progress');
              if (col === 'In Review') return st.includes('review');
              return st.includes('done') || st.includes('complete');
            });
            return (
              <View key={col} style={[{ width: 250, backgroundColor: '#F8FAFC', borderRadius: 14, padding: 10, borderWidth: 1, borderColor: colors.border, gap: 8 }, dk.soft]}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Text variant="titleSmall" style={[{ fontWeight: '800', color: colors.navy }, dk.text]}>
                    {col}
                  </Text>
                  <Chip compact style={[{ backgroundColor: colors.primaryLight }, dk.soft]} textStyle={[{ color: colors.primary, fontWeight: '700', fontSize: 11 }, dk.primary]}>
                    {colTasks.length}
                  </Chip>
                </View>
                {colTasks.length === 0 ? (
                  <Text variant="bodySmall" style={[{ color: colors.textMuted, paddingVertical: 12 }, dk.muted]}>
                    No tasks
                  </Text>
                ) : (
                  colTasks.map((t, idx) => (
                    <TouchableOpacity
                      key={t.id || idx}
                      activeOpacity={0.85}
                      onPress={() => {
                        (globalThis as any).__emsSelectedTask = t;
                        onNavigate?.('Task Details');
                      }}
                    >
                      <Surface elevation={1} style={[{ backgroundColor: '#FFFFFF', borderRadius: 12, padding: 12, gap: 4 }, dk.card]}>
                        <Text variant="titleSmall" style={[{ fontWeight: '700', color: colors.text }, dk.text]} numberOfLines={2}>
                          {t.title || t.taskTitle || `Task ${idx + 1}`}
                        </Text>
                        <Text variant="labelSmall" style={[{ color: colors.textMuted }, dk.muted]}>
                          {t.projectName || 'General'} {t.dueDate ? `• ${String(t.dueDate).slice(0, 10)}` : ''}
                        </Text>
                      </Surface>
                    </TouchableOpacity>
                  ))
                )}
              </View>
            );
          })}
        </ScrollView>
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
              <Surface elevation={1} style={[styles.card, { borderLeftWidth: 4, borderLeftColor: badge.fg }, dk.card]}>
                <View style={styles.row}>
                  <Text variant="labelSmall" style={[styles.taskId, dk.primary]}>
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

                <Text variant="titleMedium" style={[styles.title, dk.text]}>
                  {title}
                </Text>

                <View style={styles.metaRow}>
                  {t.sprint || t.projectName ? (
                    <Text variant="bodySmall" style={[styles.meta, dk.muted]}>
                      {t.sprint || t.projectName}
                    </Text>
                  ) : null}
                  {t.priority ? (
                    <Text variant="bodySmall" style={[styles.meta, dk.muted]}>
                      • {t.priority} Priority
                    </Text>
                  ) : null}
                  {t.dueDate ? (
                    <Text variant="bodySmall" style={[styles.meta, dk.muted]}>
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
    paddingVertical: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#0F172A',
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
  },
  summaryVal: {
    fontWeight: '900',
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
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#0F172A',
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    backgroundColor: '#FFFFFF',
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
