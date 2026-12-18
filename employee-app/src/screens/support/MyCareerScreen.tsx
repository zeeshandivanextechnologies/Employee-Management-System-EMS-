import React, { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  ActivityIndicator,
  Button,
  Chip,
  ProgressBar,
  Surface,
  Text,
  TextInput,
} from 'react-native-paper';
import { Card, ScreenShell } from '../../components/AppUI';
import { colors, radius } from '../../theme/tokens';
import { useAppTheme } from '../../context/ThemeContext';
import { apiClient, getEmployeeCode } from '../../config/api';

export default function MyCareerScreen({
  onBack,
  onNavigate,
}: {
  onBack?: () => void;
  onNavigate?: (s: string) => void;
}) {
  const empCode = getEmployeeCode();
  const { isDark } = useAppTheme();
  const [profile, setProfile] = useState<any>(null);
  const [courses, setCourses] = useState<any[]>([]);
  const [reviews, setReviews] = useState<any[]>([]);
  const [skills, setSkills] = useState<string[]>([]);
  const [goals, setGoals] = useState<string[]>([]);
  const [newSkill, setNewSkill] = useState('');
  const [newGoal, setNewGoal] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    const loadCareer = async () => {
      try {
        setLoading(true);
        setError(null);
        const [profRes, trainRes, perfRes] = await Promise.all([
          apiClient.get(`/account/employee-profile?employeeCode=${encodeURIComponent(empCode)}`).catch(() => ({ data: {} })),
          apiClient.get('/trainings').catch(() => ({ data: {} })),
          apiClient.get('/performance/reviews').catch(() => ({ data: {} })),
        ]);

        const profJson = profRes.data || {};
        const trainJson = trainRes.data || {};
        const perfJson = perfRes.data || {};

        if (!active) return;

        const user = profJson?.user || null;
        setProfile(user);
        const savedSkills = user?.profileData?.settings?.skills ?? user?.profileData?.skills;
        const savedGoals = user?.profileData?.settings?.goals ?? user?.profileData?.goals;
        setSkills(Array.isArray(savedSkills) ? savedSkills : []);
        setGoals(Array.isArray(savedGoals) ? savedGoals : []);

        const trainList = Array.isArray(trainJson?.data)
          ? trainJson.data
          : Array.isArray(trainJson?.trainings)
            ? trainJson.trainings
            : Array.isArray(trainJson?.courses)
              ? trainJson.courses
              : [];
        setCourses(trainList);

        const perfList = Array.isArray(perfJson?.data)
          ? perfJson.data
          : Array.isArray(perfJson?.reviews)
            ? perfJson.reviews
            : [];
        setReviews(perfList);
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : 'Failed to load career profile');
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadCareer();
    return () => {
      active = false;
    };
  }, [empCode]);

  const handleAddSkill = async () => {
    const val = newSkill.trim();
    if (!val) return;
    const next = [...skills, val];
    setSkills(next);
    setNewSkill('');
    await apiClient
      .patch('/account/employee-settings', { employeeCode: empCode, settings: { skills: next } })
      .catch(() => { });
  };

  const handleAddGoal = async () => {
    const val = newGoal.trim();
    if (!val) return;
    const next = [...goals, val];
    setGoals(next);
    setNewGoal('');
    await apiClient
      .patch('/account/employee-settings', { employeeCode: empCode, settings: { goals: next } })
      .catch(() => { });
  };

  return (
    <ScreenShell title="My Career" subtitle="Growth, skills, training & reviews" onBack={onBack}>
      {loading ? (
        <View style={styles.centerBox}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.mutedText, isDark && { color: '#94A3B8' }]}>Loading career profile...</Text>
        </View>
      ) : error ? (
        <Card style={{ ...styles.emptyCard, ...(isDark ? { backgroundColor: '#0F172A', borderColor: '#1E293B' } : {}) }}>
          <View style={[styles.emptyIcon, { backgroundColor: isDark ? '#3A1212' : '#FEF2F2' }]}>
            <Ionicons name="alert-circle-outline" size={28} color="#FCA5A5" />
          </View>
          <Text style={[styles.errorText, isDark && { color: '#FCA5A5' }]}>{error}</Text>
        </Card>
      ) : (
        <>
          <Surface elevation={2} style={[styles.heroCard, isDark && { backgroundColor: '#0F172A', borderColor: '#1E293B' }]}>
            <View style={styles.heroGlow} pointerEvents="none" />
            <View style={styles.heroTop}>
              <View style={{ flex: 1 }}>
                <Text style={styles.heroEyebrow}>CAREER OVERVIEW</Text>
                <Text style={styles.heroTitle}>{profile?.designation || 'Designation Not Set'}</Text>
                <Text style={styles.heroSub}>
                  {[
                    profile?.department || null,
                    profile?.profileData?.joiningDate
                      ? `Joined: ${profile.profileData.joiningDate}`
                      : null,
                    profile?.profileData?.experience
                      ? `Exp: ${profile.profileData.experience}`
                      : null,
                  ]
                    .filter(Boolean)
                    .join(' • ') || profile?.fullName || empCode}
                </Text>
              </View>
              <View style={styles.heroIcon}>
                <Ionicons name="trending-up-outline" size={24} color="#93C5FD" />
              </View>
            </View>
          </Surface>

          <Card style={{ ...styles.card, ...(isDark ? { backgroundColor: '#0F172A', borderColor: '#1E293B' } : {}) }}>
            <View style={styles.sectionHead}>
              <View style={[styles.sectionIcon, isDark && { backgroundColor: '#172554' }]}>
                <Ionicons name="sparkles-outline" size={18} color={isDark ? '#93C5FD' : colors.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.sectionTitle, isDark && { color: '#F1F5F9' }]}>Skills &amp; Competencies</Text>
                <Text style={[styles.sectionSub, isDark && { color: '#94A3B8' }]}>Add skills that describe your strengths.</Text>
              </View>
            </View>
            <View style={styles.chipWrap}>
              {skills.length === 0 ? (
                <Text style={[styles.mutedText, isDark && { color: '#94A3B8' }]}>No skills added yet.</Text>
              ) : (
                skills.map((s, idx) => (
                  <Chip
                    key={`${s}-${idx}`}
                    compact
                    style={[
                      styles.chip,
                      isDark && { backgroundColor: '#111C30', borderColor: '#24324A', borderWidth: 1 },
                    ]}
                    textStyle={[styles.chipText, isDark && { color: '#CBD5E1' }]}
                  >
                    {s}
                  </Chip>
                ))
              )}
            </View>
            <View style={styles.addRow}>
              <TextInput
                mode="outlined"
                dense
                placeholder="Add skill..."
                value={newSkill}
                onChangeText={setNewSkill}
                outlineColor={isDark ? '#334155' : '#CBD5E1'}
                activeOutlineColor={colors.primary}
                textColor={isDark ? '#F8FAFC' : colors.text}
                placeholderTextColor={isDark ? '#64748B' : '#94A3B8'}
                style={[styles.input, isDark && { backgroundColor: '#111C30' }]}
              />
              <Button mode="contained" compact onPress={handleAddSkill} contentStyle={styles.addBtnContent}>
                Add
              </Button>
            </View>
          </Card>

          <Card style={{ ...styles.card, ...(isDark ? { backgroundColor: '#0F172A', borderColor: '#1E293B' } : {}) }}>
            <View style={styles.sectionHead}>
              <View style={[styles.sectionIcon, { backgroundColor: isDark ? '#052E2B' : '#ECFDF5' }]}>
                <Ionicons name="flag-outline" size={18} color={isDark ? '#6EE7B7' : '#059669'} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.sectionTitle, isDark && { color: '#F1F5F9' }]}>My Career Goals</Text>
                <Text style={[styles.sectionSub, isDark && { color: '#94A3B8' }]}>Milestones you're working towards.</Text>
              </View>
            </View>
            {goals.length === 0 ? (
              <Text style={[styles.mutedText, isDark && { color: '#94A3B8' }]}>No career goals added yet.</Text>
            ) : (
              goals.map((g, idx) => (
                <View key={`${g}-${idx}`} style={styles.listRow}>
                  <View style={[styles.listIcon, isDark && { backgroundColor: '#052E2B' }]}>
                    <Ionicons name="flag-outline" size={14} color={isDark ? '#6EE7B7' : '#059669'} />
                  </View>
                  <Text style={[styles.listText, isDark && { color: '#F1F5F9' }]}>{g}</Text>
                </View>
              ))
            )}
            <View style={styles.addRow}>
              <TextInput
                mode="outlined"
                dense
                placeholder="Add career goal..."
                value={newGoal}
                onChangeText={setNewGoal}
                outlineColor={isDark ? '#334155' : '#CBD5E1'}
                activeOutlineColor={colors.primary}
                textColor={isDark ? '#F8FAFC' : colors.text}
                placeholderTextColor={isDark ? '#64748B' : '#94A3B8'}
                style={[styles.input, isDark && { backgroundColor: '#111C30' }]}
              />
              <Button mode="contained" compact onPress={handleAddGoal} contentStyle={styles.addBtnContent}>
                Add
              </Button>
            </View>
          </Card>

          <Card style={{ ...styles.card, ...(isDark ? { backgroundColor: '#0F172A', borderColor: '#1E293B' } : {}) }}>
            <View style={styles.rowBetween}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.sectionTitle, isDark && { color: '#F1F5F9' }]}>Training &amp; Development</Text>
                <Text style={[styles.sectionSub, isDark && { color: '#94A3B8' }]}>Courses assigned to you</Text>
              </View>
              <Button textColor={isDark ? '#93C5FD' : colors.primary} onPress={() => onNavigate?.('Training & Courses')}>
                View All
              </Button>
            </View>
            {courses.length === 0 ? (
              <Text style={[styles.mutedText, isDark && { color: '#94A3B8' }]}>No training courses assigned.</Text>
            ) : (
              courses.slice(0, 3).map((c, idx) => {
                const prog =
                  typeof c.progress === 'number'
                    ? Math.max(0, Math.min(1, c.progress > 1 ? c.progress / 100 : c.progress))
                    : 0;
                return (
                  <View key={c.id || idx} style={[styles.courseRow, isDark && { backgroundColor: '#111C30', borderColor: '#24324A' }]}>
                    <View style={styles.courseHead}>
                      <View style={[styles.courseIcon, isDark && { backgroundColor: '#172554' }]}>
                        <Ionicons name="book-outline" size={14} color={isDark ? '#93C5FD' : colors.primary} />
                      </View>
                      <Text style={[styles.listText, isDark && { color: '#F1F5F9' }]} numberOfLines={2}>
                        {c.title || c.courseName || 'Course'}
                      </Text>
                      <Text style={[styles.coursePct, isDark && { color: '#93C5FD' }]}>{Math.round(prog * 100)}%</Text>
                    </View>
                    <ProgressBar
                      progress={prog}
                      color={isDark ? '#93C5FD' : colors.primary}
                      style={[styles.progress, isDark && { backgroundColor: '#1E293B' }]}
                    />
                  </View>
                );
              })
            )}
          </Card>

          <Card style={{ ...styles.card, ...(isDark ? { backgroundColor: '#0F172A', borderColor: '#1E293B' } : {}) }}>
            <View style={styles.rowBetween}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.sectionTitle, isDark && { color: '#F1F5F9' }]}>Performance History</Text>
                <Text style={[styles.sectionSub, isDark && { color: '#94A3B8' }]}>Your latest review cycles</Text>
              </View>
              <Button textColor={isDark ? '#93C5FD' : colors.primary} onPress={() => onNavigate?.('Performance Reviews')}>
                View All
              </Button>
            </View>
            {reviews.length === 0 ? (
              <Text style={[styles.mutedText, isDark && { color: '#94A3B8' }]}>No performance reviews recorded yet.</Text>
            ) : (
              reviews.slice(0, 3).map((r, idx) => (
                <View key={r.id || idx} style={styles.listRow}>
                  <View style={[styles.listIcon, { backgroundColor: isDark ? '#3A2505' : '#FFFBEB' }]}>
                    <Ionicons name="star-outline" size={14} color="#FCD34D" />
                  </View>
                  <Text style={[styles.listText, isDark && { color: '#F1F5F9' }]}>
                    {r.period || r.cycle || 'Review'} — {r.rating || r.score || 'N/A'}
                  </Text>
                </View>
              ))
            )}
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
  heroSub: { color: '#CBD5E1', marginTop: 6, fontSize: 12, lineHeight: 18, fontWeight: '500' },
  heroIcon: { width: 46, height: 46, borderRadius: 15, backgroundColor: 'rgba(255,255,255,0.14)', alignItems: 'center', justifyContent: 'center' },

  card: { marginBottom: 12, borderRadius: 22, padding: 16, borderWidth: 1, borderColor: '#E2E8F0', gap: 12 },
  sectionHead: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  sectionIcon: { width: 38, height: 38, borderRadius: 12, backgroundColor: '#EFF6FF', alignItems: 'center', justifyContent: 'center' },
  sectionTitle: { color: colors.navy, fontWeight: '900', fontSize: 15 },
  sectionSub: { color: colors.textSecondary, fontSize: 12, marginTop: 4, lineHeight: 18 },

  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { backgroundColor: '#EFF6FF' },
  chipText: { fontSize: 11, fontWeight: '700', color: colors.primary },
  addRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 2 },
  input: { flex: 1, backgroundColor: '#FFFFFF' },
  addBtnContent: { minHeight: 42 },

  listRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 8 },
  listIcon: { width: 30, height: 30, borderRadius: 10, backgroundColor: '#ECFDF5', alignItems: 'center', justifyContent: 'center' },
  listText: { flex: 1, color: colors.text, fontSize: 13, fontWeight: '700', lineHeight: 19 },

  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  courseRow: { backgroundColor: '#F8FAFC', borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 14, padding: 12, gap: 8, marginBottom: 8 },
  courseHead: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  courseIcon: { width: 28, height: 28, borderRadius: 9, backgroundColor: '#EFF6FF', alignItems: 'center', justifyContent: 'center' },
  coursePct: { color: colors.primary, fontSize: 12, fontWeight: '900' },
  progress: { height: 7, borderRadius: radius.sm, backgroundColor: '#E2E8F0' },

  mutedText: { color: colors.textMuted, fontSize: 13, lineHeight: 19 },
  errorText: { color: colors.danger, textAlign: 'center', fontWeight: '700', fontSize: 13 },
});
