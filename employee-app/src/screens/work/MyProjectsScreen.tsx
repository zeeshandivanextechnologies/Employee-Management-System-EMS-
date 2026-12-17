import React, { useEffect, useState } from 'react';
import { Platform, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, ProgressBar, SegmentedButtons, Surface, Text } from 'react-native-paper';
import { Card, ScreenShell } from '../../components/AppUI';
import { colors, radius } from '../../theme/tokens';
import { useDarkOverrides } from '../../theme/darkStyles';
import { apiClient } from '../../config/api';

interface ProjectItem {
  id: string;
  title?: string;
  projectName?: string;
  clientName?: string;
  department?: string;
  deadline?: string;
  progress?: number;
  status?: string;
}

interface Props {
  onBack?: () => void;
  onNavigate?: (s: string) => void;
}

function getStatusMeta(status?: string) {
  const s = (status || '').toLowerCase();
  if (s.includes('complete') || s.includes('done')) {
    return { bg: '#ECFDF5', fg: '#059669', accent: '#10B981' };
  }
  if (s.includes('hold') || s.includes('pending')) {
    return { bg: '#FFFBEB', fg: '#D97706', accent: '#F59E0B' };
  }
  return { bg: '#EFF6FF', fg: colors.primary, accent: colors.primary };
}

export default function MyProjectsScreen({ onBack, onNavigate }: Props) {
  const dk = useDarkOverrides();
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [filter, setFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    const loadProjects = async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await apiClient.get('/projects');
        const json = res.data;
        const list: ProjectItem[] = Array.isArray(json?.data)
          ? json.data
          : Array.isArray(json?.projects)
            ? json.projects
            : Array.isArray(json)
              ? json
              : [];

        if (active) {
          setProjects(list);
        }
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : 'Failed to load projects');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadProjects();
    return () => {
      active = false;
    };
  }, []);

  const completedCount = projects.filter((p) =>
    (p.status || '').toLowerCase().includes('complete')
  ).length;
  const activeCount = projects.length - completedCount;

  const filteredProjects = projects.filter((p) => {
    const isCompleted = (p.status || '').toLowerCase().includes('complete');
    if (filter === 'Active') return !isCompleted;
    if (filter === 'Completed') return isCompleted;
    return true;
  });

  return (
    <ScreenShell title="My Projects" subtitle="Assigned projects & progress" onBack={onBack}>
      {loading ? (
        <View style={styles.centerBox}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.mutedText, dk.muted]}>Loading projects...</Text>
        </View>
      ) : error ? (
        <Card style={styles.emptyCard}>
          <Ionicons name="alert-circle-outline" size={34} color={colors.danger} />
          <Text style={[styles.errorText, dk.danger]}>{error}</Text>
        </Card>
      ) : projects.length === 0 ? (
        <Card style={styles.emptyCard}>
          <Ionicons name="folder-open-outline" size={38} color={colors.textMuted} />
          <Text variant="titleSmall" style={[styles.emptyTitle, dk.text]}>
            No Projects Assigned
          </Text>
          <Text style={[styles.mutedText, dk.muted]}>
            Your assigned projects will appear here once added.
          </Text>
        </Card>
      ) : (
        <>
          <Surface elevation={2} style={styles.heroCard}>
            <View style={styles.heroTop}>
              <View>
                <Text variant="labelSmall" style={styles.heroEyebrow}>
                  WORKSPACE OVERVIEW
                </Text>
                <Text variant="titleMedium" style={styles.heroTitle}>
                  Project Portfolio
                </Text>
              </View>
              <View style={styles.heroBadge}>
                <Ionicons name="rocket-outline" size={16} color="#93C5FD" />
                <Text style={styles.heroBadgeText}>{projects.length} Total</Text>
              </View>
            </View>

            <View style={styles.heroStats}>
              <View style={styles.heroStatBox}>
                <Text variant="titleLarge" style={styles.heroStatVal}>
                  {projects.length}
                </Text>
                <Text variant="labelSmall" style={styles.heroStatLabel}>
                  Assigned
                </Text>
              </View>
              <View style={styles.heroDivider} />
              <View style={styles.heroStatBox}>
                <Text variant="titleLarge" style={[styles.heroStatVal, { color: '#FBBF24' }]}>
                  {activeCount}
                </Text>
                <Text variant="labelSmall" style={styles.heroStatLabel}>
                  In Progress
                </Text>
              </View>
              <View style={styles.heroDivider} />
              <View style={styles.heroStatBox}>
                <Text variant="titleLarge" style={[styles.heroStatVal, { color: '#34D399' }]}>
                  {completedCount}
                </Text>
                <Text variant="labelSmall" style={styles.heroStatLabel}>
                  Completed
                </Text>
              </View>
            </View>
          </Surface>

          <SegmentedButtons
            value={filter}
            onValueChange={setFilter}
            style={styles.filterBar}
            buttons={[
              { value: 'All', label: `All (${projects.length})` },
              { value: 'Active', label: `Active (${activeCount})` },
              { value: 'Completed', label: `Done (${completedCount})` },
            ]}
          />

          {filteredProjects.length === 0 ? (
            <Card style={styles.emptyCard}>
              <Text style={[styles.mutedText, dk.muted]}>No {filter.toLowerCase()} projects found.</Text>
            </Card>
          ) : (
            filteredProjects.map((project, index) => {
              const name = project.projectName || project.title || `Project ${index + 1}`;
              const progressValue =
                typeof project.progress === 'number'
                  ? Math.max(
                      0,
                      Math.min(1, project.progress > 1 ? project.progress / 100 : project.progress)
                    )
                  : 0;
              const pct = Math.round(progressValue * 100);
              const meta = getStatusMeta(project.status);

              return (
                <TouchableOpacity
                  key={project.id || `${name}-${index}`}
                  activeOpacity={0.85}
                  onPress={() => onNavigate?.('Project Details')}
                >
                  <Surface elevation={1} style={[styles.projectCard, dk.card, { borderLeftColor: meta.accent }]}>
                    <View style={styles.rowBetween}>
                      <View style={styles.titleRow}>
                        <View style={[styles.iconBox, { backgroundColor: meta.bg }]}>
                          <Ionicons name="briefcase-outline" size={18} color={meta.fg} />
                        </View>
                        <Text variant="titleMedium" style={[styles.title, dk.text]} numberOfLines={2}>
                          {name}
                        </Text>
                      </View>
                      {project.status ? (
                        <View style={[styles.statusPill, { backgroundColor: meta.bg }]}>
                          <Text style={[styles.statusText, { color: meta.fg }]}>
                            {project.status}
                          </Text>
                        </View>
                      ) : null}
                    </View>

                    <View style={styles.metaPills}>
                      {project.clientName ? (
                        <View style={[styles.metaPill, dk.soft]}>
                          <Ionicons name="business-outline" size={13} color={colors.textMuted} />
                          <Text style={[styles.metaText, dk.muted]}>{project.clientName}</Text>
                        </View>
                      ) : null}
                      {project.department ? (
                        <View style={[styles.metaPill, dk.soft]}>
                          <Ionicons name="layers-outline" size={13} color={colors.textMuted} />
                          <Text style={[styles.metaText, dk.muted]}>{project.department}</Text>
                        </View>
                      ) : null}
                      {project.deadline ? (
                        <View style={[styles.metaPill, dk.soft]}>
                          <Ionicons name="calendar-outline" size={13} color={colors.textMuted} />
                          <Text style={[styles.metaText, dk.muted]}>{project.deadline}</Text>
                        </View>
                      ) : null}
                    </View>

                    <View style={styles.progressWrap}>
                      <View style={styles.rowBetween}>
                        <Text style={[styles.progressLabel, dk.muted]}>Completion</Text>
                        <Text style={[styles.progressPct, { color: meta.fg }]}>{pct}%</Text>
                      </View>
                      <ProgressBar
                        progress={progressValue}
                        color={meta.accent}
                        style={[styles.progressBar, dk.track]}
                      />
                    </View>

                    <View style={[styles.cardFooter, dk.soft && { borderTopColor: '#1E293B' }]}>
                      <Text style={[styles.footerHint, dk.primary]}>Tap to view milestones & tasks</Text>
                      <Ionicons name="arrow-forward" size={15} color={colors.primary} />
                    </View>
                  </Surface>
                </TouchableOpacity>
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
    paddingVertical: 56,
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
  heroCard: {
    backgroundColor: colors.navy,
    borderRadius: radius.lg,
    padding: 18,
    marginBottom: 14,
  },
  heroTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  heroEyebrow: {
    color: '#93C5FD',
    letterSpacing: 1,
    fontWeight: '700',
  },
  heroTitle: {
    color: '#FFFFFF',
    fontWeight: '700',
    marginTop: 2,
  },
  heroBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255,255,255,0.1)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  heroBadgeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  heroStats: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: radius.md,
    paddingVertical: 12,
  },
  heroStatBox: {
    flex: 1,
    alignItems: 'center',
  },
  heroStatVal: {
    color: '#FFFFFF',
    fontWeight: '800',
  },
  heroStatLabel: {
    color: '#CBD5E1',
    marginTop: 2,
  },
  heroDivider: {
    width: 1,
    height: 28,
    backgroundColor: 'rgba(255,255,255,0.14)',
  },
  filterBar: {
    marginBottom: 14,
  },
  projectCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: radius.lg,
    padding: 16,
    marginBottom: 12,
    borderLeftWidth: 4,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  titleRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  iconBox: {
    width: 38,
    height: 38,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    flex: 1,
    color: colors.text,
    fontWeight: '700',
  },
  statusPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '700',
  },
  metaPills: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 12,
  },
  metaPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.sm,
  },
  metaText: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: '500',
  },
  progressWrap: {
    marginTop: 14,
    gap: 6,
  },
  progressLabel: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: '600',
  },
  progressPct: {
    fontSize: 12,
    fontWeight: '700',
  },
  progressBar: {
    height: 7,
    borderRadius: radius.sm,
    backgroundColor: '#E2E8F0',
  },
  cardFooter: {
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  footerHint: {
    fontSize: 12,
    color: colors.primary,
    fontWeight: '600',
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
