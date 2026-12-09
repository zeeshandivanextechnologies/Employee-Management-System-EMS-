import React, { useEffect, useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  ActivityIndicator,
  Button,
  Chip,
  ProgressBar,
  Text,
  TextInput,
} from 'react-native-paper';
import { Card, ScreenShell } from '../../components/AppUI';
import { colors, radius } from '../../theme/tokens';

const BASE_URL =
  Platform.OS === 'web' ? 'http://localhost:5000/api/v1' : 'http://192.168.1.8:5000/api/v1';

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
  const [task, setTask] = useState<TaskItem | null>(null);
  const [comment, setComment] = useState('');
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
      const res = await fetch(`${BASE_URL}/tasks/${encodeURIComponent(task.id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: nextStatus,
          remarks: comment.trim() || task.remarks || '',
        }),
      });
      if (res.ok) {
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

  return (
    <ScreenShell title="Task Details" subtitle={subtitle} onBack={onBack}>
      {loading ? (
        <View style={styles.centerBox}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.mutedText}>Loading task details...</Text>
        </View>
      ) : error ? (
        <Card style={styles.emptyCard}>
          <Ionicons name="alert-circle-outline" size={32} color={colors.danger} />
          <Text style={styles.errorText}>{error}</Text>
        </Card>
      ) : !task ? (
        <Card style={styles.emptyCard}>
          <Ionicons name="checkbox-outline" size={36} color={colors.textMuted} />
          <Text style={styles.mutedText}>No task details found.</Text>
        </Card>
      ) : (
        <>
          <Card style={styles.card}>
            <View style={styles.row}>
              {task.priority ? (
                <View style={[styles.badge, styles.chip]}>
                  <Text style={styles.chipText}>{task.priority} Priority</Text>
                </View>
              ) : null}
              {task.status ? (
                <View style={[styles.badge, styles.activeChip]}>
                  <Text style={styles.activeText}>{task.status}</Text>
                </View>
              ) : null}
            </View>

            <Text variant="titleLarge" style={styles.title}>
              {task.title || task.taskTitle || 'Untitled Task'}
            </Text>

            {task.description ? (
              <Text variant="bodyMedium" style={styles.desc}>
                {task.description}
              </Text>
            ) : null}

            <View style={styles.metaBox}>
              {task.projectName ? (
                <Text variant="bodySmall" style={styles.metaText}>
                  Project: {task.projectName}
                </Text>
              ) : null}
              {task.assignedBy || task.assigneeName ? (
                <Text variant="bodySmall" style={styles.metaText}>
                  {task.assignedBy
                    ? `Assigned By: ${task.assignedBy}`
                    : `Assignee: ${task.assigneeName}`}
                </Text>
              ) : null}
              {task.dueDate ? (
                <Text variant="bodySmall" style={styles.metaText}>
                  Due Date: {task.dueDate}
                </Text>
              ) : null}
            </View>

            <View style={styles.progressWrap}>
              <View style={styles.rowBetween}>
                <Text style={styles.metaText}>Progress</Text>
                <Text style={styles.metaText}>{Math.round(progressVal * 100)}%</Text>
              </View>
              <ProgressBar progress={progressVal} color={colors.primary} style={styles.progressBar} />
            </View>
          </Card>

          <Card style={styles.card}>
            <Text variant="titleSmall" style={styles.sectionTitle}>
              Add Comment / Work Note
            </Text>
            <TextInput
              mode="outlined"
              dense
              multiline
              numberOfLines={2}
              placeholder="Write progress note or question..."
              value={comment}
              onChangeText={setComment}
              style={styles.input}
            />
            <View style={styles.actionRow}>
              <Button
                mode="outlined"
                compact
                loading={updating}
                disabled={updating}
                onPress={() => handleQuickStatus('In Progress')}
                style={{ flex: 1 }}
              >
                Start Task
              </Button>
              <Button
                mode="contained"
                compact
                loading={updating}
                disabled={updating}
                onPress={() => handleQuickStatus('Submitted for Review')}
                style={{ flex: 1 }}
              >
                Submit for Review
              </Button>
            </View>
          </Card>

          <Button
            mode="outlined"
            onPress={() => onNavigate?.('Update Task Status')}
            style={styles.btn}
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
  emptyCard: { alignItems: 'center', paddingVertical: 32, gap: 8, borderRadius: radius.lg },
  card: { marginBottom: 14, borderRadius: radius.lg, padding: 16 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 10 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, maxWidth: '100%' },
  chip: { backgroundColor: '#FFFBEB' },
  chipText: { color: '#D97706', fontSize: 11, fontWeight: '700' },
  activeChip: { backgroundColor: '#EFF6FF' },
  activeText: { color: colors.primary, fontSize: 11, fontWeight: '700' },
  title: { color: colors.text, fontWeight: '700' },
  desc: { color: colors.textMuted, marginTop: 8, lineHeight: 20 },
  metaBox: { marginTop: 12, gap: 4 },
  metaText: { color: colors.textMuted },
  progressWrap: { marginTop: 12, gap: 6 },
  progressBar: { height: 6, borderRadius: radius.sm, backgroundColor: '#E2E8F0' },
  sectionTitle: { color: colors.text, fontWeight: '700', marginBottom: 8 },
  input: { marginBottom: 10, backgroundColor: '#FFFFFF' },
  actionRow: { flexDirection: 'row', gap: 8 },
  btn: { borderRadius: radius.md },
  mutedText: { color: colors.textMuted, textAlign: 'center' },
  errorText: { color: colors.danger, textAlign: 'center' },
});
