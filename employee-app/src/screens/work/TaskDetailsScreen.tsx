import React, { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  ActivityIndicator,
  Button,
  ProgressBar,
  Text,
  TextInput,
} from 'react-native-paper';
import { Card, ScreenShell } from '../../components/AppUI';
import { colors, radius } from '../../theme/tokens';
import { useAppTheme } from '../../context/ThemeContext';
import { apiClient, getEmployeeCode } from '../../config/api';

interface TaskItem {
  id: string;
  title?: string;
  taskTitle?: string;
  description?: string;
  sprint?: string;
  projectName?: string;
  priority?: string;
  status?: string;
  assigneeName?: string;
  assignedBy?: string;
  dueDate?: string;
  progress?: number;
  remarks?: string;
}

export default function TaskDetailsScreen({
  onBack,
  onNavigate,
}: {
  onBack?: () => void;
  onNavigate?: (s: string) => void;
}) {
  const { isDark } = useAppTheme();
  const [task, setTask] = useState<TaskItem | null>(null);
  const [comment, setComment] = useState('');
  const [comments, setComments] = useState<any[]>([]);
  const [postingComment, setPostingComment] = useState(false);

  const loadComments = async (tid: string) => {
    try {
      const r = await apiClient.get(`/tasks/${encodeURIComponent(tid)}/comments`);
      if (r.data?.success && Array.isArray(r.data.data)) setComments(r.data.data);
    } catch {}
  };

  const handlePostComment = async () => {
    if (!task?.id || !comment.trim()) return;
    setPostingComment(true);
    try {
      const empCode = getEmployeeCode();
      const r = await apiClient.post(`/tasks/${encodeURIComponent(task.id)}/comments`, {
        employeeCode: empCode,
        authorName: empCode,
        comment: comment.trim(),
      });
      if (r.data?.success && r.data.data) {
        setComments((prev) => [...prev, r.data.data]);
        setComment('');
      }
    } catch {} finally {
      setPostingComment(false);
    }
  };
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const preselected: TaskItem | null = (globalThis as any).__emsSelectedTask || null;
    if (preselected) {
      setTask(preselected);
      setLoading(false);
      return;
    }

    const loadTask = async () => {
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
          setTask(list[0] || null);
        }
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : 'Failed to load task details');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadTask();
    return () => {
      active = false;
    };
  }, []);

  const handleQuickStatus = async (nextStatus: string) => {
    if (!task?.id) return;
    setUpdating(true);
    try {
      const res = await apiClient.patch(`/tasks/${encodeURIComponent(task.id)}`, {
        status: nextStatus,
        remarks: comment.trim() || task.remarks || '',
      });
      if (res.status >= 200 && res.status < 300) {
        const updated = { ...task, status: nextStatus, remarks: comment.trim() || task.remarks };
        setTask(updated);
        (globalThis as any).__emsSelectedTask = updated;
        setComment('');
      }
    } finally {
      setUpdating(false);
    }
  };

  const subtitle = task
    ? [task.id, task.sprint || task.projectName].filter(Boolean).join(' • ') || 'Task Overview'
    : 'Task Overview';

  const progressVal =
    typeof task?.progress === 'number'
      ? Math.max(0, Math.min(1, task.progress > 1 ? task.progress / 100 : task.progress))
      : task?.status?.toLowerCase() === 'done' || task?.status?.toLowerCase() === 'completed'
        ? 1
        : task?.status?.toLowerCase().includes('progress')
          ? 0.5
          : 0;

  const status = task?.status || 'Pending';
  const statusLower = status.toLowerCase();
  const statusTone =
    statusLower === 'done' || statusLower === 'completed'
      ? { bg: isDark ? '#052E2B' : '#ECFDF5', fg: isDark ? '#6EE7B7' : '#059669', border: isDark ? '#134E4A' : '#A7F3D0', icon: 'checkmark-circle' as const }
      : statusLower.includes('progress')
        ? { bg: isDark ? '#172554' : '#EFF6FF', fg: isDark ? '#93C5FD' : '#2563EB', border: isDark ? '#1D4ED8' : '#BFDBFE', icon: 'play-circle' as const }
        : statusLower.includes('review')
          ? { bg: isDark ? '#2E1065' : '#F5F3FF', fg: isDark ? '#C4B5FD' : '#7C3AED', border: isDark ? '#5B21B6' : '#DDD6FE', icon: 'eye' as const }
          : { bg: isDark ? '#3A2505' : '#FFFBEB', fg: isDark ? '#FCD34D' : '#D97706', border: isDark ? '#92400E' : '#FDE68A', icon: 'time' as const };

  const priority = task?.priority || '';
  const priorityTone =
    priority.toLowerCase() === 'high'
      ? { bg: isDark ? '#3A1212' : '#FEF2F2', fg: isDark ? '#FCA5A5' : '#DC2626', border: isDark ? '#7F1D1D' : '#FECACA' }
      : priority.toLowerCase() === 'medium'
        ? { bg: isDark ? '#3A2505' : '#FFFBEB', fg: isDark ? '#FCD34D' : '#D97706', border: isDark ? '#92400E' : '#FDE68A' }
        : priority.toLowerCase() === 'low'
          ? { bg: isDark ? '#052E2B' : '#ECFDF5', fg: isDark ? '#6EE7B7' : '#059669', border: isDark ? '#134E4A' : '#A7F3D0' }
          : { bg: isDark ? '#1E293B' : '#F8FAFC', fg: isDark ? '#CBD5E1' : '#64748B', border: isDark ? '#334155' : '#E2E8F0' };

  return (
    <ScreenShell title="Task Details" subtitle={subtitle} onBack={onBack}>
      {loading ? (
        <View style={styles.centerBox}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.mutedText, isDark && { color: '#94A3B8' }]}>Loading task details...</Text>
        </View>
      ) : error ? (
        <Card style={{ ...styles.emptyCard, ...(isDark ? { backgroundColor: '#0F172A', borderColor: '#1E293B' } : {}) }}>
          <View style={[styles.emptyIcon, { backgroundColor: isDark ? '#3A1212' : '#FEF2F2' }]}>
            <Ionicons name="alert-circle-outline" size={28} color={colors.danger} />
          </View>
          <Text style={[styles.emptyTitle, isDark && { color: '#F1F5F9' }]}>Could not load task</Text>
          <Text style={[styles.mutedText, isDark && { color: '#94A3B8' }]}>{error}</Text>
        </Card>
      ) : !task ? (
        <Card style={{ ...styles.emptyCard, ...(isDark ? { backgroundColor: '#0F172A', borderColor: '#1E293B' } : {}) }}>
          <View style={[styles.emptyIcon, isDark && { backgroundColor: '#1E293B' }]}>
            <Ionicons name="checkbox-outline" size={28} color={isDark ? '#93C5FD' : colors.primary} />
          </View>
          <Text style={[styles.emptyTitle, isDark && { color: '#F1F5F9' }]}>No task details found</Text>
          <Text style={[styles.mutedText, isDark && { color: '#94A3B8' }]}>Select a task to view its details.</Text>
        </Card>
      ) : (
        <>
          <Card style={{ ...styles.heroCard, ...(isDark ? { backgroundColor: '#0F172A', borderColor: '#1E293B' } : {}) }}>
            <View style={styles.badgeRow}>
              {task.priority ? (
                <View style={[styles.badge, { backgroundColor: priorityTone.bg, borderColor: priorityTone.border }]}>
                  <Ionicons name="flag-outline" size={12} color={priorityTone.fg} />
                  <Text style={[styles.badgeText, { color: priorityTone.fg }]}>{task.priority} Priority</Text>
                </View>
              ) : null}
              <View style={[styles.badge, { backgroundColor: statusTone.bg, borderColor: statusTone.border }]}>
                <Ionicons name={statusTone.icon} size={12} color={statusTone.fg} />
                <Text style={[styles.badgeText, { color: statusTone.fg }]}>{status}</Text>
              </View>
            </View>

            <Text style={[styles.title, isDark && { color: '#F8FAFC' }]}>
              {task.title || task.taskTitle || 'Untitled Task'}
            </Text>

            {task.description ? (
              <Text style={[styles.desc, isDark && { color: '#94A3B8' }]}>
                {task.description}
              </Text>
            ) : (
              <Text style={[styles.desc, isDark && { color: '#64748B' }]}>
                No description provided for this task.
              </Text>
            )}

            <View style={[styles.progressPanel, isDark && { backgroundColor: '#111C30', borderColor: '#24324A' }]}>
              <View style={styles.rowBetween}>
                <View style={styles.progressLabelWrap}>
                  <Ionicons name="analytics-outline" size={14} color={isDark ? '#93C5FD' : colors.primary} />
                  <Text style={[styles.progressLabel, isDark && { color: '#CBD5E1' }]}>Progress</Text>
                </View>
                <Text style={[styles.progressPct, { color: statusTone.fg }]}>{Math.round(progressVal * 100)}%</Text>
              </View>
              <ProgressBar
                progress={progressVal}
                color={statusTone.fg}
                style={[styles.progressBar, isDark && { backgroundColor: '#1E293B' }]}
              />
            </View>
          </Card>

          <Card style={{ ...styles.card, ...(isDark ? { backgroundColor: '#0F172A', borderColor: '#1E293B' } : {}) }}>
            <View style={styles.sectionHead}>
              <View>
                <Text style={[styles.sectionTitle, isDark && { color: '#F1F5F9' }]}>Task Info</Text>
                <Text style={[styles.sectionSub, isDark && { color: '#94A3B8' }]}>Key details for this assignment</Text>
              </View>
              <View style={[styles.sectionIcon, isDark && { backgroundColor: '#172554' }]}>
                <Ionicons name="information-circle-outline" size={18} color={isDark ? '#93C5FD' : colors.primary} />
              </View>
            </View>

            <View style={styles.metaGrid}>
              <View style={[styles.metaItem, isDark && { backgroundColor: '#111C30', borderColor: '#24324A' }]}>
                <Text style={[styles.metaLabel, isDark && { color: '#94A3B8' }]}>Project</Text>
                <Text style={[styles.metaValue, isDark && { color: '#F1F5F9' }]} numberOfLines={2}>{task.projectName || '—'}</Text>
              </View>
              <View style={[styles.metaItem, isDark && { backgroundColor: '#111C30', borderColor: '#24324A' }]}>
                <Text style={[styles.metaLabel, isDark && { color: '#94A3B8' }]}>Sprint</Text>
                <Text style={[styles.metaValue, isDark && { color: '#F1F5F9' }]} numberOfLines={2}>{task.sprint || '—'}</Text>
              </View>
              <View style={[styles.metaItem, isDark && { backgroundColor: '#111C30', borderColor: '#24324A' }]}>
                <Text style={[styles.metaLabel, isDark && { color: '#94A3B8' }]}>Assigned By</Text>
                <Text style={[styles.metaValue, isDark && { color: '#F1F5F9' }]} numberOfLines={2}>{task.assignedBy || task.assigneeName || '—'}</Text>
              </View>
              <View style={[styles.metaItem, isDark && { backgroundColor: '#111C30', borderColor: '#24324A' }]}>
                <Text style={[styles.metaLabel, isDark && { color: '#94A3B8' }]}>Due Date</Text>
                <Text style={[styles.metaValue, isDark && { color: '#F1F5F9' }]} numberOfLines={2}>{task.dueDate ? String(task.dueDate).slice(0, 10) : '—'}</Text>
              </View>
            </View>
          </Card>

          <Card style={{ ...styles.card, ...(isDark ? { backgroundColor: '#0F172A', borderColor: '#1E293B' } : {}) }}>
            <View style={styles.sectionHead}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.sectionTitle, isDark && { color: '#F1F5F9' }]}>Add Comment / Work Note</Text>
                <Text style={[styles.sectionSub, isDark && { color: '#94A3B8' }]}>Add a note or update progress before changing status.</Text>
              </View>
              <View style={[styles.sectionIcon, { backgroundColor: isDark ? '#052E2B' : '#ECFDF5' }]}>
                <Ionicons name="chatbubble-ellipses-outline" size={18} color={isDark ? '#6EE7B7' : '#059669'} />
              </View>
            </View>

            <TextInput
              mode="outlined"
              multiline
              numberOfLines={3}
              placeholder="Write progress note or question..."
              value={comment}
              onChangeText={setComment}
              outlineColor={isDark ? '#334155' : '#CBD5E1'}
              activeOutlineColor={colors.primary}
              textColor={isDark ? '#F8FAFC' : colors.text}
              placeholderTextColor={isDark ? '#64748B' : '#94A3B8'}
              style={[styles.input, isDark && { backgroundColor: '#111C30' }]}
            />
            <View style={styles.actionRow}>
              <Button
                mode="outlined"
                loading={updating}
                disabled={updating}
                onPress={() => handleQuickStatus('In Progress')}
                style={[styles.actionBtn, isDark && { borderColor: '#334155' }]}
                contentStyle={styles.actionBtnContent}
                icon="play-circle-outline"
                textColor={isDark ? '#93C5FD' : colors.primary}
              >
                Start Task
              </Button>
              <Button
                mode="contained"
                loading={updating}
                disabled={updating}
                onPress={() => handleQuickStatus('Submitted for Review')}
                style={styles.actionBtn}
                contentStyle={styles.actionBtnContent}
                icon="send-outline"
              >
                Submit for Review
              </Button>
            </View>
          </Card>

          <Button
            mode="outlined"
            onPress={() => onNavigate?.('Update Task Status')}
            style={[styles.navBtn, isDark && { borderColor: '#334155' }]}
            contentStyle={styles.navBtnContent}
            icon="create-outline"
            textColor={isDark ? '#CBD5E1' : colors.navy}
          >
            Update Task Status
          </Button>
        </>
      )}
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  centerBox: { paddingVertical: 48, alignItems: 'center', gap: 10 },
  emptyCard: { alignItems: 'center', paddingVertical: 32, gap: 8, borderRadius: 22 },
  emptyIcon: { width: 58, height: 58, borderRadius: 18, backgroundColor: '#EFF6FF', alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  emptyTitle: { color: colors.navy, fontSize: 16, fontWeight: '800' },
  mutedText: { color: colors.textMuted, textAlign: 'center', fontSize: 13, lineHeight: 19 },

  heroCard: { marginBottom: 0, borderRadius: 24, padding: 20, gap: 14 },
  badgeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
    maxWidth: '100%',
  },
  badgeText: { fontSize: 11, fontWeight: '800' },
  title: { color: colors.navy, fontWeight: '900', fontSize: 24, lineHeight: 30, letterSpacing: -0.4 },
  desc: { color: colors.textSecondary, fontSize: 14, lineHeight: 22 },
  progressPanel: {
    marginTop: 4,
    gap: 10,
    padding: 14,
    borderRadius: 16,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  progressLabelWrap: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  progressLabel: { color: colors.textSecondary, fontSize: 13, fontWeight: '700' },
  progressPct: { fontSize: 14, fontWeight: '900' },
  progressBar: { height: 8, borderRadius: radius.pill, backgroundColor: '#E2E8F0' },

  card: { marginBottom: 0, borderRadius: 22, padding: 18, gap: 14 },
  sectionHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 },
  sectionTitle: { color: colors.navy, fontWeight: '900', fontSize: 16 },
  sectionSub: { color: colors.textSecondary, fontSize: 12, marginTop: 4, lineHeight: 18 },
  sectionIcon: { width: 38, height: 38, borderRadius: 12, backgroundColor: '#EFF6FF', alignItems: 'center', justifyContent: 'center' },

  metaGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  metaItem: {
    width: '48%',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 16,
    padding: 12,
    gap: 5,
  },
  metaLabel: { color: colors.textMuted, fontSize: 11, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.3 },
  metaValue: { color: colors.text, fontSize: 14, fontWeight: '800', lineHeight: 20 },

  input: { backgroundColor: '#FFFFFF' },
  actionRow: { flexDirection: 'row', gap: 10 },
  actionBtn: { flex: 1, borderRadius: 14 },
  actionBtnContent: { minHeight: 46 },
  navBtn: { borderRadius: 14, borderColor: '#CBD5E1' },
  navBtnContent: { minHeight: 48 },
});
