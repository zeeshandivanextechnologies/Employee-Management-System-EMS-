import React, { useEffect, useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, Button, Chip, ProgressBar, Text } from 'react-native-paper';
import { Card, ScreenShell } from '../../components/AppUI';
import { colors, radius } from '../../theme/tokens';

const BASE_URL =
  Platform.OS === 'web' ? 'http://localhost:5000/api/v1' : 'http://192.168.1.8:5000/api/v1';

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

export default function ProjectDetailsScreen({
  onBack,
  onNavigate,
}: {
  onBack?: () => void;
  onNavigate?: (s: string) => void;
}) {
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
          fetch(`${BASE_URL}/projects`),
          fetch(`${BASE_URL}/tasks`),
        ]);

        const projJson = await projRes.json();
        const taskJson = await taskRes.json();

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

  return (
    <ScreenShell title="Project Details" subtitle="Milestones, team & sprint progress" onBack={onBack}>
      {loading ? (
        <View style={styles.centerBox}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.mutedText}>Loading project details...</Text>
        </View>
      ) : error ? (
        <Card style={styles.emptyCard}>
          <Ionicons name="alert-circle-outline" size={32} color={colors.danger} />
          <Text style={styles.errorText}>{error}</Text>
        </Card>
      ) : !project ? (
        <Card style={styles.emptyCard}>
          <Ionicons name="folder-open-outline" size={36} color={colors.textMuted} />
          <Text style={styles.mutedText}>No project details found.</Text>
        </Card>
      ) : (
        <>
          <Card style={styles.card}>
            {project.status ? (
              <Chip compact style={styles.chip} textStyle={styles.chipText}>
                {project.status}
              </Chip>
            ) : null}
            <Text variant="titleLarge" style={styles.title}>
              {projectName}
            </Text>
            <Text variant="bodySmall" style={styles.meta}>
              {[
                project.clientName ? `Client: ${project.clientName}` : null,
                project.department ? `Dept: ${project.department}` : null,
                project.leadName ? `Lead: ${project.leadName}` : null,
                `${pct}% Complete`,
              ]
                .filter(Boolean)
                .join(' • ')}
            </Text>
            {project.deadline ? (
              <Text variant="bodySmall" style={styles.deadline}>
                Deadline: {project.deadline}
              </Text>
            ) : null}
            {project.description ? (
              <Text variant="bodyMedium" style={styles.desc}>
                {project.description}
              </Text>
            ) : null}
            <ProgressBar
              progress={progressValue}
              color={colors.primary}
              style={styles.progressBar}
            />
          </Card>

          <Card style={styles.card}>
            <Text variant="titleMedium" style={styles.sectionTitle}>
              Project Tasks &amp; Milestones
            </Text>
            {tasks.length === 0 ? (
              <Text style={styles.mutedText}>No tasks found for this project.</Text>
            ) : (
              tasks.map((task, idx) => (
                <View key={task.id || idx} style={styles.milestoneRow}>
                  <Text style={styles.milestoneName} numberOfLines={1}>
                    {task.title || task.taskTitle || `Task ${idx + 1}`}
                  </Text>
                  {task.status ? (
                    <Chip compact style={styles.taskChip} textStyle={styles.taskChipText}>
                      {task.status}
                    </Chip>
                  ) : null}
                </View>
              ))
            )}
          </Card>

          <Button
            mode="contained"
            onPress={() => onNavigate?.('My Tasks')}
            style={styles.btn}
          >
            View All My Tasks
          </Button>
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
  card: {
    marginBottom: 14,
    borderRadius: radius.lg,
    padding: 16,
  },
  chip: {
    alignSelf: 'flex-start',
    backgroundColor: '#EFF6FF',
    marginBottom: 8,
  },
  chipText: {
    color: colors.primary,
    fontSize: 11,
    fontWeight: '700',
  },
  title: {
    color: colors.text,
    fontWeight: '700',
  },
  meta: {
    color: colors.textMuted,
    marginTop: 6,
  },
  deadline: {
    color: colors.textMuted,
    marginTop: 4,
  },
  desc: {
    color: colors.text,
    marginTop: 10,
  },
  progressBar: {
    height: 7,
    borderRadius: radius.sm,
    marginTop: 14,
    backgroundColor: '#E2E8F0',
  },
  sectionTitle: {
    color: colors.text,
    fontWeight: '700',
    marginBottom: 10,
  },
  milestoneRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    gap: 10,
  },
  milestoneName: {
    flex: 1,
    color: colors.text,
    fontSize: 14,
  },
  taskChip: {
    backgroundColor: colors.surface,
  },
  taskChipText: {
    fontSize: 11,
  },
  btn: {
    borderRadius: radius.md,
    marginTop: 4,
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
