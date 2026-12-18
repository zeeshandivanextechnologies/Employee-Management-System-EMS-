import React, { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, Button, ProgressBar, Text } from 'react-native-paper';
import { Card, ScreenShell } from '../../components/AppUI';
import { colors, radius } from '../../theme/tokens';
import { useAppTheme } from '../../context/ThemeContext';
import { apiClient } from '../../config/api';

interface ProjectItem {
  id: string;
  title?: string;
  projectName?: string;
  clientName?: string;
  department?: string;
  leadName?: string;
  deadline?: string;
  progress?: number;
  status?: string;
  description?: string;
}

interface TaskItem {
  id: string;
  title?: string;
  taskTitle?: string;
  status?: string;
  projectName?: string;
}

function getStatusTone(status?: string, isDark?: boolean) {
  const s = (status || '').toLowerCase();
  if (s.includes('complete') || s.includes('done')) {
    return isDark
      ? { bg: '#052E2B', fg: '#6EE7B7', border: '#134E4A' }
      : { bg: '#ECFDF5', fg: '#059669', border: '#A7F3D0' };
  }
  if (s.includes('hold') || s.includes('pending')) {
    return isDark
      ? { bg: '#3A2505', fg: '#FCD34D', border: '#92400E' }
      : { bg: '#FFFBEB', fg: '#D97706', border: '#FDE68A' };
  }
  if (s.includes('progress')) {
    return isDark
      ? { bg: '#172554', fg: '#93C5FD', border: '#1D4ED8' }
      : { bg: '#EFF6FF', fg: colors.primary, border: '#BFDBFE' };
  }
  return isDark
    ? { bg: '#1E293B', fg: '#CBD5E1', border: '#334155' }
    : { bg: '#F8FAFC', fg: colors.textSecondary, border: '#E2E8F0' };
}

export default function ProjectDetailsScreen({
  onBack,
  onNavigate,
}: {
  onBack?: () => void;
  onNavigate?: (s: string) => void;
}) {
  const { isDark } = useAppTheme();
  const [project, setProject] = useState<ProjectItem | null>(null);
  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    const loadDetails = async () => {
      try {
        setLoading(true);
        setError(null);

        const [projRes, taskRes] = await Promise.all([
          apiClient.get('/projects'),
          apiClient.get('/tasks'),
        ]);

        const projJson = projRes.data;
        const taskJson = taskRes.data;

        const projList: ProjectItem[] = Array.isArray(projJson?.data)
          ? projJson.data
          : Array.isArray(projJson?.projects)
            ? projJson.projects
            : Array.isArray(projJson)
              ? projJson
              : [];

        const taskList: TaskItem[] = Array.isArray(taskJson?.data)
          ? taskJson.data
          : Array.isArray(taskJson?.tasks)
            ? taskJson.tasks
            : Array.isArray(taskJson)
              ? taskJson
              : [];

        if (active) {
          setProject(projList[0] || null);
          setTasks(taskList.slice(0, 5));
        }
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : 'Failed to load project details');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadDetails();
    return () => {
      active = false;
    };
  }, []);

  const projectName = project?.projectName || project?.title || 'Project Details';
  const progressValue =
    typeof project?.progress === 'number'
      ? Math.max(0, Math.min(1, project.progress > 1 ? project.progress / 100 : project.progress))
      : 0;
  const pct = Math.round(progressValue * 100);
  const statusTone = getStatusTone(project?.status, isDark);

  return (
    <ScreenShell title="Project Details" subtitle="Milestones, team & sprint progress" onBack={onBack}>
      {loading ? (
        <View style={styles.centerBox}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.mutedText, isDark && { color: '#94A3B8' }]}>Loading project details...</Text>
        </View>
      ) : error ? (
        <Card style={{ ...styles.emptyCard, ...(isDark ? { backgroundColor: '#0F172A', borderColor: '#1E293B' } : {}) }}>
          <View style={[styles.emptyIcon, { backgroundColor: isDark ? '#3A1212' : '#FEF2F2' }]}>
            <Ionicons name="alert-circle-outline" size={30} color={colors.danger} />
          </View>
          <Text style={[styles.errorText, isDark && { color: '#FCA5A5' }]}>{error}</Text>
        </Card>
      ) : !project ? (
        <Card style={{ ...styles.emptyCard, ...(isDark ? { backgroundColor: '#0F172A', borderColor: '#1E293B' } : {}) }}>
          <View style={[styles.emptyIcon, isDark && { backgroundColor: '#1E293B' }]}>
            <Ionicons name="folder-open-outline" size={30} color={isDark ? '#93C5FD' : colors.textMuted} />
          </View>
          <Text style={[styles.mutedText, isDark && { color: '#94A3B8' }]}>No project details found.</Text>
        </Card>
      ) : (
        <>
          <Card style={{ ...styles.card, ...(isDark ? { backgroundColor: '#0F172A', borderColor: '#1E293B' } : {}) }}>
            <View style={styles.heroTop}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.heroEyebrow, isDark && { color: '#93C5FD' }]}>PROJECT OVERVIEW</Text>
                <Text style={[styles.title, isDark && { color: '#F8FAFC' }]}>{projectName}</Text>
              </View>
              <View style={[styles.heroIcon, isDark && { backgroundColor: '#172554' }]}>
                <Ionicons name="folder-open-outline" size={22} color={isDark ? '#93C5FD' : colors.primary} />
              </View>
            </View>

            {project.status ? (
              <View style={[styles.badge, { backgroundColor: statusTone.bg, borderColor: statusTone.border }]}>
                <Ionicons name="ellipse" size={9} color={statusTone.fg} />
                <Text style={[styles.badgeText, { color: statusTone.fg }]}>{project.status}</Text>
              </View>
            ) : null}

            <View style={styles.metaPills}>
              {project.clientName ? (
                <View style={[styles.metaPill, isDark && { backgroundColor: '#111C30', borderColor: '#24324A' }]}>
                  <Ionicons name="business-outline" size={13} color={isDark ? '#94A3B8' : colors.textMuted} />
                  <Text style={[styles.metaPillText, isDark && { color: '#CBD5E1' }]}>Client: {project.clientName}</Text>
                </View>
              ) : null}
              {project.department ? (
                <View style={[styles.metaPill, isDark && { backgroundColor: '#111C30', borderColor: '#24324A' }]}>
                  <Ionicons name="layers-outline" size={13} color={isDark ? '#94A3B8' : colors.textMuted} />
                  <Text style={[styles.metaPillText, isDark && { color: '#CBD5E1' }]}>Dept: {project.department}</Text>
                </View>
              ) : null}
              {project.leadName ? (
                <View style={[styles.metaPill, isDark && { backgroundColor: '#111C30', borderColor: '#24324A' }]}>
                  <Ionicons name="person-outline" size={13} color={isDark ? '#94A3B8' : colors.textMuted} />
                  <Text style={[styles.metaPillText, isDark && { color: '#CBD5E1' }]}>Lead: {project.leadName}</Text>
                </View>
              ) : null}
              {project.deadline ? (
                <View style={[styles.metaPill, isDark && { backgroundColor: '#111C30', borderColor: '#24324A' }]}>
                  <Ionicons name="calendar-outline" size={13} color={isDark ? '#94A3B8' : colors.textMuted} />
                  <Text style={[styles.metaPillText, isDark && { color: '#CBD5E1' }]}>Deadline: {project.deadline}</Text>
                </View>
              ) : null}
            </View>

            {project.description ? (
              <Text style={[styles.desc, isDark && { color: '#94A3B8' }]}>{project.description}</Text>
            ) : null}

            <View style={[styles.progressPanel, isDark && { backgroundColor: '#111C30', borderColor: '#24324A' }]}>
              <View style={styles.rowBetween}>
                <View style={styles.progressLabelWrap}>
                  <Ionicons name="analytics-outline" size={14} color={isDark ? '#93C5FD' : colors.primary} />
                  <Text style={[styles.progressLabel, isDark && { color: '#CBD5E1' }]}>Completion</Text>
                </View>
                <Text style={[styles.progressPct, { color: isDark ? '#93C5FD' : colors.primary }]}>{pct}%</Text>
              </View>
              <ProgressBar
                progress={progressValue}
                color={colors.primary}
                style={[styles.progressBar, isDark && { backgroundColor: '#1E293B' }]}
              />
            </View>
          </Card>

          <Card style={{ ...styles.card, ...(isDark ? { backgroundColor: '#0F172A', borderColor: '#1E293B' } : {}) }}>
            <View style={styles.rowBetween}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.sectionTitle, isDark && { color: '#F1F5F9' }]}>Project Tasks &amp; Milestones</Text>
                <Text style={[styles.sectionSub, isDark && { color: '#94A3B8' }]}>Latest updates for this project</Text>
              </View>
              <View style={[styles.sectionIcon, isDark && { backgroundColor: '#172554' }]}>
                <Ionicons name="list-outline" size={18} color={isDark ? '#93C5FD' : colors.primary} />
              </View>
            </View>

            {tasks.length === 0 ? (
              <View style={[styles.taskEmpty, isDark && { borderColor: '#24324A' }]}>
                <Ionicons name="checkbox-outline" size={22} color={isDark ? '#64748B' : colors.textMuted} />
                <Text style={[styles.mutedText, isDark && { color: '#94A3B8' }]}>No tasks found for this project.</Text>
              </View>
            ) : (
              tasks.map((task, idx) => {
                const tone = getStatusTone(task.status, isDark);
                return (
                  <View key={task.id || idx} style={[styles.milestoneRow, isDark && { borderBottomColor: '#1E293B' }]}>
                    <View style={[styles.milestoneIndex, isDark && { backgroundColor: '#172554' }]}>
                      <Text style={[styles.milestoneIndexText, isDark && { color: '#93C5FD' }]}>{idx + 1}</Text>
                    </View>
                    <Text style={[styles.milestoneName, isDark && { color: '#F1F5F9' }]} numberOfLines={1}>
                      {task.title || task.taskTitle || `Task ${idx + 1}`}
                    </Text>
                    {task.status ? (
                      <View style={[styles.taskBadge, { backgroundColor: tone.bg, borderColor: tone.border }]}>
                        <Text style={[styles.taskBadgeText, { color: tone.fg }]} numberOfLines={1}>{task.status}</Text>
                      </View>
                    ) : null}
                  </View>
                );
              })
            )}
          </Card>

          <Button
            mode="contained"
            onPress={() => onNavigate?.('My Tasks')}
            style={styles.btn}
            contentStyle={styles.btnContent}
            labelStyle={styles.btnLabel}
            icon="checkbox-outline"
          >
            View All My Tasks
          </Button>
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

  card: { marginBottom: 14, borderRadius: 22, padding: 18, borderWidth: 1, borderColor: '#E2E8F0', gap: 14 },
  heroTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 },
  heroEyebrow: { color: colors.primary, fontSize: 11, fontWeight: '800', letterSpacing: 0.8 },
  title: { color: colors.navy, fontWeight: '900', fontSize: 22, lineHeight: 28, letterSpacing: -0.4, marginTop: 6 },
  heroIcon: { width: 44, height: 44, borderRadius: 14, backgroundColor: '#EFF6FF', alignItems: 'center', justifyContent: 'center' },

  badge: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 7, paddingHorizontal: 11, paddingVertical: 7, borderRadius: 999, borderWidth: 1, maxWidth: '100%' },
  badgeText: { fontSize: 11, fontWeight: '800' },

  metaPills: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  metaPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 7,
    maxWidth: '100%',
  },
  metaPillText: { color: colors.textSecondary, fontSize: 11, fontWeight: '700' },

  desc: { color: colors.textSecondary, fontSize: 14, lineHeight: 21 },

  progressPanel: { gap: 10, padding: 14, borderRadius: 16, backgroundColor: '#F8FAFC', borderWidth: 1, borderColor: '#E2E8F0' },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  progressLabelWrap: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  progressLabel: { color: colors.textSecondary, fontSize: 13, fontWeight: '700' },
  progressPct: { fontSize: 14, fontWeight: '900' },
  progressBar: { height: 8, borderRadius: radius.pill, backgroundColor: '#E2E8F0' },

  sectionTitle: { color: colors.navy, fontWeight: '900', fontSize: 16 },
  sectionSub: { color: colors.textSecondary, fontSize: 12, marginTop: 4, lineHeight: 18 },
  sectionIcon: { width: 38, height: 38, borderRadius: 12, backgroundColor: '#EFF6FF', alignItems: 'center', justifyContent: 'center' },

  taskEmpty: { flexDirection: 'row', alignItems: 'center', gap: 10, borderWidth: 1, borderColor: '#E2E8F0', borderStyle: 'dashed', borderRadius: 14, paddingVertical: 18, paddingHorizontal: 14 },
  milestoneRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  milestoneIndex: { width: 26, height: 26, borderRadius: 9, backgroundColor: '#EFF6FF', alignItems: 'center', justifyContent: 'center' },
  milestoneIndexText: { color: colors.primary, fontSize: 11, fontWeight: '900' },
  milestoneName: { flex: 1, color: colors.text, fontSize: 13, fontWeight: '700' },
  taskBadge: { paddingHorizontal: 9, paddingVertical: 5, borderRadius: 999, borderWidth: 1, maxWidth: '45%' },
  taskBadgeText: { fontSize: 10, fontWeight: '800' },

  btn: { borderRadius: 14, marginTop: 2 },
  btnContent: { height: 48 },
  btnLabel: { fontSize: 14, fontWeight: '800' },

  mutedText: { color: colors.textMuted, textAlign: 'center', fontSize: 13, lineHeight: 19 },
  errorText: { color: colors.danger, textAlign: 'center', fontWeight: '700', fontSize: 13 },
});
