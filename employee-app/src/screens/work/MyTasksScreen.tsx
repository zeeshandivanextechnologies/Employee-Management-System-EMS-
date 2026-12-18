import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, SegmentedButtons, Surface, Text } from 'react-native-paper';
import { Card, ScreenShell } from '../../components/AppUI';
import { colors, radius } from '../../theme/tokens';
import { translateTitle, useAppLang } from '../../theme/i18n';
import { useAppTheme } from '../../context/ThemeContext';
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

function getStatusStyle(status?: string, isDark?: boolean) {
  const s = (status || '').toLowerCase();
  if (s === 'done' || s === 'completed') {
    return isDark
      ? { bg: '#052E2B', fg: '#6EE7B7', border: '#134E4A' }
      : { bg: '#ECFDF5', fg: '#059669', border: '#A7F3D0' };
  }
  if (s.includes('progress')) {
    return isDark
      ? { bg: '#172554', fg: '#93C5FD', border: '#1D4ED8' }
      : { bg: '#EFF6FF', fg: colors.primary, border: '#BFDBFE' };
  }
  return isDark
    ? { bg: '#3A2505', fg: '#FCD34D', border: '#92400E' }
    : { bg: '#FFFBEB', fg: '#D97706', border: '#FDE68A' };
}

export default function MyTasksScreen({
  onBack,
  onNavigate,
}: {
  onBack?: () => void;
  onNavigate?: (s: string) => void;
}) {
  const lang = useAppLang();
  const { isDark } = useAppTheme();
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
  const completionPct = tasks.length > 0 ? Math.round((completedCount / tasks.length) * 100) : 0;

  const filtered = tasks.filter((t) => {
    if (filter === 'All') return true;
    const status = (t.status || '').toLowerCase();
    if (filter === 'Done') return status === 'done' || status === 'completed';
    if (filter === 'In Progress') return status.includes('progress');
    return status === 'pending' || status === 'todo' || (!status.includes('progress') && status !== 'done' && status !== 'completed');
  });

  return (
    <ScreenShell title="My Tasks" subtitle="Sprint tasks, bugs & daily updates" onBack={onBack}>
      <View style={[styles.hero, isDark && { backgroundColor: '#312E81', borderColor: '#4338CA' }]}>
        <View style={styles.heroGlow} pointerEvents="none" />
        <View style={styles.heroTop}>
          <View style={{ flex: 1 }}>
            <Text style={styles.heroEyebrow}>SPRINT OVERVIEW</Text>
            <Text style={styles.heroTitle}>
              {completedCount} of {tasks.length} Completed
            </Text>
            <Text style={styles.heroSub}>Track your assigned work and keep momentum going.</Text>
          </View>
          <View style={styles.heroPctPill}>
            <Text style={styles.heroPctText}>{completionPct}%</Text>
          </View>
        </View>

        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${completionPct}%` }]} />
        </View>

        <View style={styles.summaryRow}>
          {[
            { label: 'Total', val: tasks.length, icon: 'layers-outline' as const },
            { label: 'Pending', val: pendingCount, icon: 'time-outline' as const },
            { label: 'Active', val: activeCount, icon: 'flash-outline' as const },
            { label: 'Done', val: completedCount, icon: 'checkmark-circle-outline' as const },
          ].map((st) => (
            <View key={st.label} style={styles.summaryCard}>
              <Ionicons name={st.icon} size={14} color="rgba(255,255,255,0.85)" />
              <Text style={styles.summaryVal}>{st.val}</Text>
              <Text style={styles.summaryLabel}>{st.label}</Text>
            </View>
          ))}
        </View>
      </View>

      <View style={styles.controlsRow}>
        <View style={{ flex: 1 }}>
          <SegmentedButtons
            value={filter}
            onValueChange={setFilter}
            density="small"
            buttons={[
              { value: 'All', label: translateTitle('All', lang) },
              { value: 'Pending', label: translateTitle('Pending', lang) },
              { value: 'In Progress', label: translateTitle('Active', lang) },
              { value: 'Done', label: translateTitle('Done', lang) },
            ]}
          />
        </View>
      </View>

      <View style={styles.viewToggleRow}>
        <Text style={[styles.sectionHint, isDark && { color: '#94A3B8' }]}>
          {filtered.length} task{filtered.length === 1 ? '' : 's'}
        </Text>
        <View style={[styles.viewToggle, isDark && { backgroundColor: '#0F172A', borderColor: '#1E293B' }]}>
          <TouchableOpacity
            onPress={() => setViewMode('list')}
            activeOpacity={0.8}
            style={[styles.viewToggleBtn, viewMode === 'list' && styles.viewToggleBtnActive, viewMode === 'list' && isDark && { backgroundColor: '#172554' }]}
          >
            <Ionicons name="list-outline" size={16} color={viewMode === 'list' ? (isDark ? '#93C5FD' : colors.primary) : (isDark ? '#94A3B8' : colors.textMuted)} />
            <Text style={[styles.viewToggleText, isDark && { color: '#94A3B8' }, viewMode === 'list' && styles.viewToggleTextActive, viewMode === 'list' && isDark && { color: '#BFDBFE' }]}>List</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setViewMode('board')}
            activeOpacity={0.8}
            style={[styles.viewToggleBtn, viewMode === 'board' && styles.viewToggleBtnActive, viewMode === 'board' && isDark && { backgroundColor: '#172554' }]}
          >
            <Ionicons name="grid-outline" size={16} color={viewMode === 'board' ? (isDark ? '#93C5FD' : colors.primary) : (isDark ? '#94A3B8' : colors.textMuted)} />
            <Text style={[styles.viewToggleText, isDark && { color: '#94A3B8' }, viewMode === 'board' && styles.viewToggleTextActive, viewMode === 'board' && isDark && { color: '#BFDBFE' }]}>Board</Text>
          </TouchableOpacity>
        </View>
      </View>

      {loading ? (
        <View style={styles.centerBox}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.mutedText, isDark && { color: '#94A3B8' }]}>{translateTitle('Loading tasks...', lang)}</Text>
        </View>
      ) : error ? (
        <Card style={{ ...styles.emptyCard, ...(isDark ? { backgroundColor: '#0F172A', borderColor: '#1E293B' } : {}) }}>
          <View style={[styles.emptyIcon, { backgroundColor: isDark ? '#3A1212' : '#FEF2F2' }]}>
            <Ionicons name="alert-circle-outline" size={28} color={colors.danger} />
          </View>
          <Text style={[styles.emptyTitle, isDark && { color: '#F1F5F9' }]}>Could not load tasks</Text>
          <Text style={[styles.mutedText, isDark && { color: '#94A3B8' }]}>{error}</Text>
        </Card>
      ) : filtered.length === 0 ? (
        <Card style={{ ...styles.emptyCard, ...(isDark ? { backgroundColor: '#0F172A', borderColor: '#1E293B' } : {}) }}>
          <View style={[styles.emptyIcon, isDark && { backgroundColor: '#1E293B' }]}>
            <Ionicons name="checkbox-outline" size={28} color={isDark ? '#93C5FD' : colors.primary} />
          </View>
          <Text style={[styles.emptyTitle, isDark && { color: '#F1F5F9' }]}>
            {translateTitle('No Tasks Found', lang)}
          </Text>
          <Text style={[styles.mutedText, isDark && { color: '#94A3B8' }]}>
            No tasks match the selected filter.
          </Text>
        </Card>
      ) : viewMode === 'board' ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.boardWrap}>
          {['To Do', 'In Progress', 'In Review', 'Done'].map((col) => {
            const colTasks = tasks.filter((t) => {
              const st = String(t.status || 'To Do').toLowerCase();
              if (col === 'To Do') return st.includes('todo') || st.includes('to do') || st.includes('pending') || st.includes('new');
              if (col === 'In Progress') return st.includes('progress');
              if (col === 'In Review') return st.includes('review');
              return st.includes('done') || st.includes('complete');
            });
            const colAccent = col === 'Done' ? '#059669' : col === 'In Progress' ? '#2563EB' : col === 'In Review' ? '#7C3AED' : '#D97706';
            return (
              <View key={col} style={[styles.boardCol, isDark && { backgroundColor: '#0F172A', borderColor: '#1E293B' }]}>
                <View style={styles.boardColHead}>
                  <View style={styles.boardColTitleWrap}>
                    <View style={[styles.boardDot, { backgroundColor: colAccent }]} />
                    <Text style={[styles.boardColTitle, isDark && { color: '#F1F5F9' }]}>{col}</Text>
                  </View>
                  <View style={[styles.boardCount, isDark && { backgroundColor: '#1E293B' }]}>
                    <Text style={[styles.boardCountText, isDark && { color: '#CBD5E1' }]}>{colTasks.length}</Text>
                  </View>
                </View>
                {colTasks.length === 0 ? (
                  <View style={[styles.boardEmpty, isDark && { borderColor: '#24324A' }]}>
                    <Text style={[styles.boardEmptyText, isDark && { color: '#64748B' }]}>No tasks</Text>
                  </View>
                ) : (
                  colTasks.map((t, idx) => {
                    const badge = getStatusStyle(t.status, isDark);
                    return (
                      <TouchableOpacity
                        key={t.id || idx}
                        activeOpacity={0.85}
                        onPress={() => {
                          (globalThis as any).__emsSelectedTask = t;
                          onNavigate?.('Task Details');
                        }}
                      >
                        <View style={[styles.boardCard, isDark && { backgroundColor: '#111C30', borderColor: '#24324A' }]}>
                          <View style={[styles.boardCardAccent, { backgroundColor: badge.fg }]} />
                          <Text style={[styles.boardCardTitle, isDark && { color: '#F1F5F9' }]} numberOfLines={2}>
                            {t.title || t.taskTitle || `Task ${idx + 1}`}
                          </Text>
                          <Text style={[styles.boardCardMeta, isDark && { color: '#94A3B8' }]} numberOfLines={1}>
                            {t.projectName || t.sprint || 'General'}
                          </Text>
                          {t.dueDate ? (
                            <View style={styles.boardDueRow}>
                              <Ionicons name="calendar-outline" size={11} color={isDark ? '#94A3B8' : colors.textMuted} />
                              <Text style={[styles.boardDueText, isDark && { color: '#94A3B8' }]}>{String(t.dueDate).slice(0, 10)}</Text>
                            </View>
                          ) : null}
                        </View>
                      </TouchableOpacity>
                    );
                  })
                )}
              </View>
            );
          })}
        </ScrollView>
      ) : (
        filtered.map((t, index) => {
          const title = t.title || t.taskTitle || `Task ${index + 1}`;
          const badge = getStatusStyle(t.status, isDark);
          const priority = t.priority || '';
          const priorityColor =
            priority.toLowerCase() === 'high' ? '#DC2626'
              : priority.toLowerCase() === 'medium' ? '#D97706'
                : priority.toLowerCase() === 'low' ? '#059669'
                  : (isDark ? '#94A3B8' : colors.textMuted);

          return (
            <TouchableOpacity
              key={t.id || `${title}-${index}`}
              activeOpacity={0.85}
              onPress={() => {
                (globalThis as any).__emsSelectedTask = t;
                onNavigate?.('Task Details');
              }}
            >
              <Surface elevation={0} style={[styles.card, isDark && { backgroundColor: '#0F172A', borderColor: '#1E293B' }]}>
                <View style={[styles.cardAccent, { backgroundColor: badge.fg }]} />
                <View style={styles.cardMain}>
                  <View style={styles.row}>
                    <View style={[styles.taskIdPill, isDark && { backgroundColor: '#172554' }]}>
                      <Text style={[styles.taskId, isDark && { color: '#93C5FD' }]} numberOfLines={1}>{t.id || `TSK-${index + 1}`}</Text>
                    </View>
                    {t.status ? (
                      <View style={[styles.statusBadge, { backgroundColor: badge.bg, borderColor: badge.border }]}>
                        <Text style={[styles.statusBadgeText, { color: badge.fg }]} numberOfLines={1}>
                          {t.status}
                        </Text>
                      </View>
                    ) : null}
                  </View>

                  <Text style={[styles.title, isDark && { color: '#F1F5F9' }]}>{title}</Text>

                  <View style={styles.metaRow}>
                    {t.sprint || t.projectName ? (
                      <View style={[styles.metaPill, isDark && { backgroundColor: '#111C30', borderColor: '#24324A' }]}>
                        <Ionicons name="briefcase-outline" size={12} color={isDark ? '#94A3B8' : colors.textMuted} />
                        <Text style={[styles.metaPillText, isDark && { color: '#CBD5E1' }]}>{t.sprint || t.projectName}</Text>
                      </View>
                    ) : null}
                    {t.priority ? (
                      <View style={[styles.metaPill, isDark && { backgroundColor: '#111C30', borderColor: '#24324A' }]}>
                        <Ionicons name="flag-outline" size={12} color={priorityColor} />
                        <Text style={[styles.metaPillText, { color: priorityColor }]}>{t.priority}</Text>
                      </View>
                    ) : null}
                    {t.dueDate ? (
                      <View style={[styles.metaPill, isDark && { backgroundColor: '#111C30', borderColor: '#24324A' }]}>
                        <Ionicons name="calendar-outline" size={12} color={isDark ? '#94A3B8' : colors.textMuted} />
                        <Text style={[styles.metaPillText, isDark && { color: '#CBD5E1' }]}>{String(t.dueDate).slice(0, 10)}</Text>
                      </View>
                    ) : null}
                  </View>
                </View>
                <View style={styles.cardArrow}>
                  <Ionicons name="chevron-forward" size={18} color={isDark ? '#64748B' : '#94A3B8'} />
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
  hero: {
    backgroundColor: '#4F46E5',
    borderRadius: 24,
    padding: 20,
    gap: 16,
    borderWidth: 1,
    borderColor: '#4F46E5',
    overflow: 'hidden',
  },
  heroGlow: {
    position: 'absolute',
    top: -30,
    right: -10,
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: 'rgba(255,255,255,0.10)',
  },
  heroTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 },
  heroEyebrow: { color: 'rgba(255,255,255,0.75)', fontSize: 11, fontWeight: '800', letterSpacing: 0.8 },
  heroTitle: { color: '#FFFFFF', fontSize: 24, fontWeight: '900', marginTop: 6, letterSpacing: -0.4 },
  heroSub: { color: 'rgba(255,255,255,0.78)', fontSize: 12, marginTop: 6, lineHeight: 18, fontWeight: '500' },
  heroPctPill: {
    backgroundColor: 'rgba(255,255,255,0.18)',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  heroPctText: { color: '#FFFFFF', fontWeight: '900', fontSize: 15 },
  progressTrack: { height: 9, borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.2)', overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: '#34D399', borderRadius: 999 },
  summaryRow: { flexDirection: 'row', gap: 8 },
  summaryCard: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: 14,
    paddingVertical: 10,
    alignItems: 'center',
    gap: 3,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  summaryVal: { color: '#FFFFFF', fontSize: 17, fontWeight: '900' },
  summaryLabel: { color: 'rgba(255,255,255,0.82)', fontSize: 10, fontWeight: '700' },

  controlsRow: { marginTop: 2 },
  viewToggleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  sectionHint: { color: colors.textSecondary, fontSize: 12, fontWeight: '700' },
  viewToggle: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 3,
    gap: 4,
  },
  viewToggleBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 9 },
  viewToggleBtnActive: { backgroundColor: '#EFF6FF' },
  viewToggleText: { color: colors.textMuted, fontSize: 12, fontWeight: '700' },
  viewToggleTextActive: { color: colors.primary },

  centerBox: { paddingVertical: 48, alignItems: 'center', gap: 10 },
  emptyCard: { alignItems: 'center', paddingVertical: 32, gap: 8, borderRadius: radius.lg },
  emptyIcon: { width: 58, height: 58, borderRadius: 18, backgroundColor: '#EFF6FF', alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  emptyTitle: { color: colors.text, fontWeight: '800', fontSize: 16 },
  mutedText: { color: colors.textMuted, textAlign: 'center', fontSize: 13, lineHeight: 19 },

  card: {
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#FFFFFF',
    marginBottom: 12,
    flexDirection: 'row',
    overflow: 'hidden',
    alignItems: 'stretch',
  },
  cardAccent: { width: 5 },
  cardMain: { flex: 1, padding: 14, gap: 10 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' },
  taskIdPill: { backgroundColor: '#EFF6FF', paddingHorizontal: 9, paddingVertical: 5, borderRadius: 8, maxWidth: '62%' },
  taskId: { color: colors.primary, fontWeight: '800', fontSize: 11 },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    maxWidth: '48%',
    alignSelf: 'flex-start',
  },
  statusBadgeText: { fontSize: 11, fontWeight: '700' },
  chip: { borderRadius: 999 },
  chipText: { fontSize: 11, fontWeight: '700' },
  title: { color: colors.text, fontWeight: '800', fontSize: 16, lineHeight: 22 },
  metaRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  metaPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  metaPillText: { color: colors.textSecondary, fontSize: 11, fontWeight: '700' },
  cardArrow: { width: 42, alignItems: 'center', justifyContent: 'center', paddingRight: 6 },

  boardWrap: { gap: 12, paddingVertical: 4, paddingRight: 4 },
  boardCol: { width: 270, backgroundColor: '#F8FAFC', borderRadius: 18, padding: 12, borderWidth: 1, borderColor: colors.border, gap: 10 },
  boardColHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  boardColTitleWrap: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  boardDot: { width: 8, height: 8, borderRadius: 4 },
  boardColTitle: { fontWeight: '800', color: colors.navy, fontSize: 14 },
  boardCount: { minWidth: 26, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 999, backgroundColor: '#EAF0F6', alignItems: 'center' },
  boardCountText: { color: colors.textSecondary, fontWeight: '800', fontSize: 11 },
  boardEmpty: { borderWidth: 1, borderColor: '#E2E8F0', borderStyle: 'dashed', borderRadius: 12, paddingVertical: 18, alignItems: 'center' },
  boardEmptyText: { color: colors.textMuted, fontSize: 12, fontWeight: '600' },
  boardCard: { backgroundColor: '#FFFFFF', borderRadius: 14, padding: 12, gap: 6, borderWidth: 1, borderColor: '#E2E8F0', overflow: 'hidden' },
  boardCardAccent: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 4 },
  boardCardTitle: { fontWeight: '800', color: colors.text, fontSize: 13, lineHeight: 18, paddingLeft: 4 },
  boardCardMeta: { color: colors.textMuted, fontSize: 11, fontWeight: '600', paddingLeft: 4 },
  boardDueRow: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingLeft: 4, marginTop: 2 },
  boardDueText: { color: colors.textMuted, fontSize: 11, fontWeight: '600' },
});
