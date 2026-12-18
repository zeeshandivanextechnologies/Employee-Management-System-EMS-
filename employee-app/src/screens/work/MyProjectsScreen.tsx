import React, { useEffect, useState } from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, ProgressBar, SegmentedButtons, Surface, Text } from 'react-native-paper';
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
  deadline?: string;
  progress?: number;
  status?: string;
}

interface Props {
  onBack?: () => void;
  onNavigate?: (s: string) => void;
}

function getStatusMeta(status?: string, isDark?: boolean) {
  const s = (status || '').toLowerCase();
  if (s.includes('complete') || s.includes('done')) {
    return isDark
      ? { bg: '#052E2B', fg: '#6EE7B7', accent: '#34D399', border: '#134E4A' }
      : { bg: '#ECFDF5', fg: '#059669', accent: '#10B981', border: '#A7F3D0' };
  }
  if (s.includes('hold') || s.includes('pending')) {
    return isDark
      ? { bg: '#3A2505', fg: '#FCD34D', accent: '#F59E0B', border: '#92400E' }
      : { bg: '#FFFBEB', fg: '#D97706', accent: '#F59E0B', border: '#FDE68A' };
  }
  return isDark
    ? { bg: '#172554', fg: '#93C5FD', accent: '#6366F1', border: '#1D4ED8' }
    : { bg: '#EFF6FF', fg: colors.primary, accent: colors.primary, border: '#BFDBFE' };
}

export default function MyProjectsScreen({ onBack, onNavigate }: Props) {
  const { isDark } = useAppTheme();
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
          <Text style={[styles.mutedText, isDark && { color: '#94A3B8' }]}>Loading projects...</Text>
        </View>
      ) : error ? (
        <Card style={{ ...styles.emptyCard, ...(isDark ? { backgroundColor: '#0F172A', borderColor: '#1E293B' } : {}) }}>
          <View style={[styles.emptyIcon, { backgroundColor: isDark ? '#3A1212' : '#FEF2F2' }]}>
            <Ionicons name="alert-circle-outline" size={30} color={colors.danger} />
          </View>
          <Text style={[styles.errorText, isDark && { color: '#FCA5A5' }]}>{error}</Text>
        </Card>
      ) : projects.length === 0 ? (
        <Card style={{ ...styles.emptyCard, ...(isDark ? { backgroundColor: '#0F172A', borderColor: '#1E293B' } : {}) }}>
          <View style={[styles.emptyIcon, isDark && { backgroundColor: '#1E293B' }]}>
            <Ionicons name="folder-open-outline" size={30} color={isDark ? '#93C5FD' : colors.textMuted} />
          </View>
          <Text style={[styles.emptyTitle, isDark && { color: '#F1F5F9' }]}>
            No Projects Assigned
          </Text>
          <Text style={[styles.mutedText, isDark && { color: '#94A3B8' }]}>
            Your assigned projects will appear here once added.
          </Text>
        </Card>
      ) : (
        <>
          <Surface elevation={2} style={[styles.heroCard, isDark && { backgroundColor: '#0F172A', borderColor: '#1E293B' }]}>
            <View style={styles.heroGlow} pointerEvents="none" />
            <View style={styles.heroTop}>
              <View style={{ flex: 1 }}>
                <Text style={styles.heroEyebrow}>WORKSPACE OVERVIEW</Text>
                <Text style={styles.heroTitle}>Project Portfolio</Text>
                <Text style={styles.heroSub}>Track delivery across your assigned projects.</Text>
              </View>
              <View style={styles.heroBadge}>
                <Ionicons name="rocket-outline" size={16} color="#93C5FD" />
                <Text style={styles.heroBadgeText}>{projects.length} Total</Text>
              </View>
            </View>

            <View style={styles.heroStats}>
              <View style={styles.heroStatBox}>
                <Text style={styles.heroStatVal}>{projects.length}</Text>
                <Text style={styles.heroStatLabel}>Assigned</Text>
              </View>
              <View style={styles.heroDivider} />
              <View style={styles.heroStatBox}>
                <Text style={[styles.heroStatVal, { color: '#FBBF24' }]}>{activeCount}</Text>
                <Text style={styles.heroStatLabel}>In Progress</Text>
              </View>
              <View style={styles.heroDivider} />
              <View style={styles.heroStatBox}>
                <Text style={[styles.heroStatVal, { color: '#34D399' }]}>{completedCount}</Text>
                <Text style={styles.heroStatLabel}>Completed</Text>
              </View>
            </View>
          </Surface>

          <View style={styles.filterRow}>
            <SegmentedButtons
              value={filter}
              onValueChange={setFilter}
              density="small"
              style={styles.filterBar}
              buttons={[
                { value: 'All', label: `All (${projects.length})` },
                { value: 'Active', label: `Active (${activeCount})` },
                { value: 'Completed', label: `Done (${completedCount})` },
              ]}
            />
            <Text style={[styles.listCount, isDark && { color: '#94A3B8' }]}>
              {filteredProjects.length} shown
            </Text>
          </View>

          {filteredProjects.length === 0 ? (
            <Card style={{ ...styles.emptyCard, ...(isDark ? { backgroundColor: '#0F172A', borderColor: '#1E293B' } : {}) }}>
              <Text style={[styles.mutedText, isDark && { color: '#94A3B8' }]}>
                No {filter.toLowerCase()} projects found.
              </Text>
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
              const meta = getStatusMeta(project.status, isDark);

              return (
                <TouchableOpacity
                  key={project.id || `${name}-${index}`}
                  activeOpacity={0.85}
                  onPress={() => onNavigate?.('Project Details')}
                >
                  <Surface elevation={1} style={[styles.projectCard, isDark && { backgroundColor: '#0F172A', borderColor: '#1E293B' }, { borderLeftColor: meta.accent }]}>
                    <View style={styles.rowBetween}>
                      <View style={styles.titleRow}>
                        <View style={[styles.iconBox, { backgroundColor: meta.bg, borderColor: meta.border, borderWidth: 1 }]}>
                          <Ionicons name="briefcase-outline" size={18} color={meta.fg} />
                        </View>
                        <Text style={[styles.title, isDark && { color: '#F1F5F9' }]} numberOfLines={2}>
                          {name}
                        </Text>
                      </View>
                      {project.status ? (
                        <View style={[styles.statusPill, { backgroundColor: meta.bg, borderColor: meta.border, borderWidth: 1 }]}>
                          <Text style={[styles.statusText, { color: meta.fg }]} numberOfLines={1}>
                            {project.status}
                          </Text>
                        </View>
                      ) : null}
                    </View>

                    <View style={styles.metaPills}>
                      {project.clientName ? (
                        <View style={[styles.metaPill, isDark && { backgroundColor: '#111C30', borderColor: '#24324A' }]}>
                          <Ionicons name="business-outline" size={13} color={isDark ? '#94A3B8' : colors.textMuted} />
                          <Text style={[styles.metaText, isDark && { color: '#CBD5E1' }]} numberOfLines={1}>{project.clientName}</Text>
                        </View>
                      ) : null}
                      {project.department ? (
                        <View style={[styles.metaPill, isDark && { backgroundColor: '#111C30', borderColor: '#24324A' }]}>
                          <Ionicons name="layers-outline" size={13} color={isDark ? '#94A3B8' : colors.textMuted} />
                          <Text style={[styles.metaText, isDark && { color: '#CBD5E1' }]} numberOfLines={1}>{project.department}</Text>
                        </View>
                      ) : null}
                      {project.deadline ? (
                        <View style={[styles.metaPill, isDark && { backgroundColor: '#111C30', borderColor: '#24324A' }]}>
                          <Ionicons name="calendar-outline" size={13} color={isDark ? '#94A3B8' : colors.textMuted} />
                          <Text style={[styles.metaText, isDark && { color: '#CBD5E1' }]} numberOfLines={1}>{project.deadline}</Text>
                        </View>
                      ) : null}
                    </View>

                    <View style={styles.progressWrap}>
                      <View style={styles.rowBetween}>
                        <View style={styles.progressLabelWrap}>
                          <Ionicons name="analytics-outline" size={13} color={isDark ? '#93C5FD' : colors.primary} />
                          <Text style={[styles.progressLabel, isDark && { color: '#94A3B8' }]}>Completion</Text>
                        </View>
                        <Text style={[styles.progressPct, { color: meta.fg }]}>{pct}%</Text>
                      </View>
                      <ProgressBar
                        progress={progressValue}
                        color={meta.accent}
                        style={[styles.progressBar, isDark && { backgroundColor: '#1E293B' }]}
                      />
                    </View>

                    <View style={[styles.cardFooter, isDark && { borderTopColor: '#1E293B' }]}>
                      <Text style={[styles.footerHint, isDark && { color: '#93C5FD' }]}>Tap to view milestones & tasks</Text>
                      <Ionicons name="arrow-forward" size={15} color={isDark ? '#93C5FD' : colors.primary} />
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
  centerBox: { paddingVertical: 56, alignItems: 'center', gap: 10 },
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
  emptyTitle: { color: colors.navy, fontWeight: '800', fontSize: 16 },
  errorText: { color: colors.danger, textAlign: 'center', fontWeight: '700', fontSize: 13 },

  heroCard: {
    backgroundColor: colors.navy,
    borderRadius: 24,
    padding: 20,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: colors.navy,
    gap: 16,
    overflow: 'hidden',
  },
  heroGlow: {
    position: 'absolute',
    top: -40,
    right: -10,
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: 'rgba(255,255,255,0.10)',
  },
  heroTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 },
  heroEyebrow: { color: '#93C5FD', letterSpacing: 1, fontWeight: '800', fontSize: 11 },
  heroTitle: { color: '#FFFFFF', fontWeight: '900', marginTop: 6, fontSize: 22, letterSpacing: -0.4 },
  heroSub: { color: 'rgba(255,255,255,0.78)', fontSize: 12, marginTop: 6, lineHeight: 18, fontWeight: '500' },
  heroBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255,255,255,0.12)',
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
  },
  heroBadgeText: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
  heroStats: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: radius.md,
    paddingVertical: 14,
  },
  heroStatBox: { flex: 1, alignItems: 'center', gap: 3 },
  heroStatVal: { color: '#FFFFFF', fontWeight: '900', fontSize: 20 },
  heroStatLabel: { color: '#CBD5E1', fontSize: 11, fontWeight: '700' },
  heroDivider: { width: 1, height: 28, backgroundColor: 'rgba(255,255,255,0.14)' },

  filterRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 14 },
  filterBar: { flex: 1 },
  listCount: { color: colors.textMuted, fontSize: 11, fontWeight: '700', minWidth: 52, textAlign: 'right' },

  projectCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 12,
  },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  titleRow: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10 },
  iconBox: { width: 40, height: 40, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  title: { flex: 1, color: colors.text, fontWeight: '800', fontSize: 15, lineHeight: 21 },
  statusPill: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999, maxWidth: '45%' },
  statusText: { fontSize: 11, fontWeight: '800' },
  metaPills: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  metaPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: radius.sm,
    maxWidth: '100%',
  },
  metaText: { color: colors.textMuted, fontSize: 11, fontWeight: '700' },
  progressWrap: { gap: 7 },
  progressLabelWrap: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  progressLabel: { color: colors.textMuted, fontSize: 12, fontWeight: '700' },
  progressPct: { fontSize: 12, fontWeight: '900' },
  progressBar: { height: 8, borderRadius: radius.sm, backgroundColor: '#E2E8F0' },
  cardFooter: {
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  footerHint: { fontSize: 12, color: colors.primary, fontWeight: '700' },
  mutedText: { color: colors.textMuted, textAlign: 'center', fontSize: 13, lineHeight: 19 },
});
