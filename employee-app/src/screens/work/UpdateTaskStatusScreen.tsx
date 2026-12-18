import React, { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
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
import { useAppTheme } from '../../context/ThemeContext';
import { apiClient } from '../../config/api';

interface TaskItem {
  id: string;
  title?: string;
  taskTitle?: string;
  status?: string;
  remarks?: string;
}

export default function UpdateTaskStatusScreen({ onBack }: { onBack?: () => void }) {
  const { isDark } = useAppTheme();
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
          <Text style={[styles.mutedText, isDark && { color: '#94A3B8' }]}>Loading task...</Text>
        </View>
      ) : !task ? (
        <Card style={{ ...styles.emptyCard, ...(isDark ? { backgroundColor: '#0F172A', borderColor: '#1E293B' } : {}) }}>
          <View style={[styles.emptyIcon, isDark && { backgroundColor: '#1E293B' }]}>
            <Ionicons name="checkbox-outline" size={28} color={isDark ? '#93C5FD' : colors.textMuted} />
          </View>
          <Text style={[styles.mutedText, isDark && { color: '#94A3B8' }]}>No task available to update.</Text>
        </Card>
      ) : (
        <>
          <Card style={{ ...styles.card, ...(isDark ? { backgroundColor: '#0F172A', borderColor: '#1E293B' } : {}) }}>
            <View style={styles.heroTop}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.heroEyebrow, isDark && { color: '#93C5FD' }]}>STATUS UPDATE</Text>
                <View style={[styles.taskIdPill, isDark && { backgroundColor: '#172554' }]}>
                  <Ionicons name="checkbox-outline" size={12} color={isDark ? '#93C5FD' : colors.primary} />
                  <Text style={[styles.taskId, isDark && { color: '#93C5FD' }]}>{task.id}</Text>
                </View>
                <Text style={[styles.title, isDark && { color: '#F8FAFC' }]}>
                  {task.title || task.taskTitle || 'Untitled Task'}
                </Text>
              </View>
              <View style={[styles.heroIcon, isDark && { backgroundColor: '#172554' }]}>
                <Ionicons name="create-outline" size={22} color={isDark ? '#93C5FD' : colors.primary} />
              </View>
            </View>
          </Card>

          <Card style={{ ...styles.card, ...(isDark ? { backgroundColor: '#0F172A', borderColor: '#1E293B' } : {}) }}>
            <View style={styles.sectionHead}>
              <View style={[styles.sectionIcon, isDark && { backgroundColor: '#172554' }]}>
                <Ionicons name="refresh-outline" size={18} color={isDark ? '#93C5FD' : colors.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.sectionTitle, isDark && { color: '#F1F5F9' }]}>Status</Text>
                <Text style={[styles.sectionSub, isDark && { color: '#94A3B8' }]}>Select the current stage of this task.</Text>
              </View>
            </View>

            <SegmentedButtons
              value={status}
              onValueChange={setStatus}
              density="small"
              style={styles.segment}
              buttons={[
                { value: 'Pending', label: 'Pending' },
                { value: 'In Progress', label: 'In Progress' },
                { value: 'Done', label: 'Done' },
              ]}
            />

            <View style={styles.sectionHead}>
              <View style={[styles.sectionIcon, { backgroundColor: isDark ? '#052E2B' : '#ECFDF5' }]}>
                <Ionicons name="chatbubble-ellipses-outline" size={18} color={isDark ? '#6EE7B7' : '#059669'} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.sectionTitle, isDark && { color: '#F1F5F9' }]}>Remarks / Progress Note</Text>
                <Text style={[styles.sectionSub, isDark && { color: '#94A3B8' }]}>Add context for this status change.</Text>
              </View>
            </View>

            <TextInput
              label="Remarks / Progress Note"
              mode="outlined"
              multiline
              numberOfLines={3}
              value={remarks}
              onChangeText={setRemarks}
              outlineColor={isDark ? '#334155' : '#CBD5E1'}
              activeOutlineColor={colors.primary}
              textColor={isDark ? '#F8FAFC' : colors.text}
              placeholderTextColor={isDark ? '#64748B' : '#94A3B8'}
              style={[styles.input, isDark && { backgroundColor: '#111C30' }]}
            />

            {error ? (
              <View style={[styles.errorBox, { backgroundColor: isDark ? '#450A0A' : '#FEF2F2', borderColor: isDark ? '#7F1D1D' : '#FECACA' }]}>
                <Ionicons name="alert-circle-outline" size={18} color={isDark ? '#FCA5A5' : colors.danger} />
                <Text style={[styles.errorText, { color: isDark ? '#FCA5A5' : colors.danger }]}>{error}</Text>
              </View>
            ) : null}

            <Button
              mode="contained"
              loading={saving}
              disabled={saving}
              onPress={handleSave}
              style={styles.btn}
              contentStyle={styles.btnContent}
              labelStyle={styles.btnLabel}
              icon="save-outline"
            >
              Save Status
            </Button>
          </Card>
        </>
      )}
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  centerBox: { paddingVertical: 48, alignItems: 'center', gap: 10 },
  emptyCard: {
    alignItems: 'center',
    paddingVertical: 32,
    paddingHorizontal: 20,
    gap: 8,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  emptyIcon: { width: 58, height: 58, borderRadius: 18, backgroundColor: '#EFF6FF', alignItems: 'center', justifyContent: 'center', marginBottom: 4 },

  card: { borderRadius: 22, padding: 18, marginBottom: 14, borderWidth: 1, borderColor: '#E2E8F0', gap: 14 },
  heroTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 },
  heroEyebrow: { color: colors.primary, fontSize: 11, fontWeight: '800', letterSpacing: 0.8 },
  taskIdPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 8,
    marginTop: 8,
    maxWidth: '100%',
  },
  taskId: { color: colors.primary, fontWeight: '800', fontSize: 11 },
  title: { color: colors.navy, fontWeight: '900', fontSize: 20, lineHeight: 26, letterSpacing: -0.3, marginTop: 8 },
  heroIcon: { width: 44, height: 44, borderRadius: 14, backgroundColor: '#EFF6FF', alignItems: 'center', justifyContent: 'center' },

  sectionHead: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  sectionIcon: { width: 38, height: 38, borderRadius: 12, backgroundColor: '#EFF6FF', alignItems: 'center', justifyContent: 'center' },
  sectionTitle: { color: colors.navy, fontWeight: '900', fontSize: 15 },
  sectionSub: { color: colors.textSecondary, fontSize: 12, marginTop: 4, lineHeight: 18 },

  segment: { marginTop: 2 },
  input: { backgroundColor: '#FFFFFF' },

  errorBox: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, borderRadius: radius.md, borderWidth: 1 },
  errorText: { fontWeight: '800', fontSize: 13, flex: 1 },

  btn: { borderRadius: 14, marginTop: 2 },
  btnContent: { height: 48 },
  btnLabel: { fontSize: 14, fontWeight: '800' },

  mutedText: { color: colors.textMuted, textAlign: 'center', fontSize: 13, lineHeight: 19 },
});
