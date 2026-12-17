import React, { useEffect, useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  ActivityIndicator,
  Button,
  SegmentedButtons,
  Text,
  TextInput,
} from 'react-native-paper';
import { Card, ScreenShell } from '../../components/AppUI';
import { colors, radius } from '../../theme/tokens';
import { useDarkOverrides } from '../../theme/darkStyles';
import { apiClient } from '../../config/api';

interface TaskItem {
  id: string;
  title?: string;
  taskTitle?: string;
  status?: string;
  remarks?: string;
}

export default function UpdateTaskStatusScreen({ onBack }: { onBack?: () => void }) {
  const dk = useDarkOverrides();
  const [task, setTask] = useState<TaskItem | null>(null);
  const [status, setStatus] = useState('In Progress');
  const [remarks, setRemarks] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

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
          const first = list[0] || null;
          setTask(first);
          if (first?.status) setStatus(first.status);
          if (first?.remarks) setRemarks(first.remarks);
        }
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : 'Failed to load task');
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

  const handleSave = async () => {
    if (!task?.id) return;
    try {
      setSaving(true);
      setError(null);
      const res = await apiClient.patch(`/tasks/${encodeURIComponent(task.id)}`, { status, remarks });
      if (res.status < 200 || res.status >= 300) {
        throw new Error('Failed to update task status');
      }
      onBack?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update task status');
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScreenShell title="Update Task Status" subtitle="Change status & add remarks" onBack={onBack}>
      {loading ? (
        <View style={styles.centerBox}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.mutedText, dk.muted]}>Loading task...</Text>
        </View>
      ) : !task ? (
        <Card style={styles.emptyCard}>
          <Ionicons name="checkbox-outline" size={36} color={colors.textMuted} />
          <Text style={[styles.mutedText, dk.muted]}>No task available to update.</Text>
        </Card>
      ) : (
        <Card style={styles.card}>
          <Text variant="labelSmall" style={[styles.taskId, dk.primary]}>
            {task.id}
          </Text>
          <Text variant="titleMedium" style={[styles.title, dk.text]}>
            {task.title || task.taskTitle || 'Untitled Task'}
          </Text>

          <Text variant="labelMedium" style={[styles.label, dk.muted]}>
            Status
          </Text>
          <SegmentedButtons
            value={status}
            onValueChange={setStatus}
            style={styles.segment}
            buttons={[
              { value: 'Pending', label: 'Pending' },
              { value: 'In Progress', label: 'In Progress' },
              { value: 'Done', label: 'Done' },
            ]}
          />

          <TextInput
            label="Remarks / Progress Note"
            mode="outlined"
            multiline
            numberOfLines={3}
            value={remarks}
            onChangeText={setRemarks}
            style={[styles.input, dk.input]}
          />

          {error ? <Text style={[styles.errorText, dk.danger]}>{error}</Text> : null}

          <Button
            mode="contained"
            loading={saving}
            disabled={saving}
            onPress={handleSave}
            style={styles.btn}
          >
            Save Status
          </Button>
        </Card>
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
  card: {
    borderRadius: radius.lg,
    padding: 16,
  },
  taskId: {
    color: colors.primary,
    fontWeight: '700',
  },
  title: {
    color: colors.text,
    fontWeight: '700',
    marginTop: 4,
    marginBottom: 14,
  },
  label: {
    color: colors.textMuted,
    marginBottom: 6,
  },
  segment: {
    marginBottom: 14,
  },
  input: {
    marginBottom: 14,
    backgroundColor: '#FFFFFF',
  },
  btn: {
    borderRadius: radius.md,
  },
  mutedText: {
    color: colors.textMuted,
    textAlign: 'center',
  },
  errorText: {
    color: colors.danger,
    marginBottom: 10,
  },
});
