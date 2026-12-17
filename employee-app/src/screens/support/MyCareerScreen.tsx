import React, { useEffect, useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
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
import { useDarkOverrides } from '../../theme/darkStyles';
import { apiClient, getEmployeeCode } from '../../config/api';

export default function MyCareerScreen({
  onBack,
  onNavigate,
}: {
  onBack?: () => void;
  onNavigate?: (s: string) => void;
}) {
  const empCode = getEmployeeCode();
  const dk = useDarkOverrides();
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
          apiClient.get('/training').catch(() => ({ data: {} })),
          apiClient.get('/performance').catch(() => ({ data: {} })),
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
      .catch(() => {});
  };

  const handleAddGoal = async () => {
    const val = newGoal.trim();
    if (!val) return;
    const next = [...goals, val];
    setGoals(next);
    setNewGoal('');
    await apiClient
      .patch('/account/employee-settings', { employeeCode: empCode, settings: { goals: next } })
      .catch(() => {});
  };

  return (
    <ScreenShell title="My Career" subtitle="Growth, skills, training & reviews" onBack={onBack}>
      {loading ? (
        <View style={styles.centerBox}>
          <ActivityIndicator size="large" color={dk.primary ? '#93C5FD' : colors.primary} />
          <Text style={[styles.mutedText, dk.muted]}>Loading career profile...</Text>
        </View>
      ) : error ? (
        <Card style={styles.emptyCard}>
          <Ionicons name="alert-circle-outline" size={32} color={dk.danger ? '#FCA5A5' : colors.danger} />
          <Text style={[styles.errorText, dk.danger]}>{error}</Text>
        </Card>
      ) : (
        <>
          <Surface elevation={2} style={[styles.heroCard, dk.card]}>
            <Text variant="labelSmall" style={styles.heroEyebrow}>
              CAREER OVERVIEW
            </Text>
            <Text variant="titleLarge" style={styles.heroTitle}>
              {profile?.designation || 'Designation Not Set'}
            </Text>
            <Text variant="bodySmall" style={styles.heroSub}>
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
          </Surface>

          <Card style={styles.card}>
            <Text variant="titleMedium" style={[styles.sectionTitle, dk.text]}>
              Skills &amp; Competencies
            </Text>
            <View style={styles.chipWrap}>
              {skills.length === 0 ? (
                <Text style={[styles.mutedText, dk.muted]}>No skills added yet.</Text>
              ) : (
                skills.map((s, idx) => (
                  <Chip key={`${s}-${idx}`} compact style={[styles.chip, dk.soft]} textStyle={dk.muted}>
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
                style={[styles.input, dk.input]}
              />
              <Button mode="contained" compact onPress={handleAddSkill}>
                Add
              </Button>
            </View>
          </Card>

          <Card style={styles.card}>
            <Text variant="titleMedium" style={[styles.sectionTitle, dk.text]}>
              My Career Goals
            </Text>
            {goals.length === 0 ? (
              <Text style={[styles.mutedText, dk.muted]}>No career goals added yet.</Text>
            ) : (
              goals.map((g, idx) => (
                <View key={`${g}-${idx}`} style={styles.listRow}>
                  <Ionicons name="flag-outline" size={16} color={dk.primary ? '#93C5FD' : colors.primary} />
                  <Text style={[styles.listText, dk.text]}>{g}</Text>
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
                style={[styles.input, dk.input]}
              />
              <Button mode="contained" compact onPress={handleAddGoal}>
                Add
              </Button>
            </View>
          </Card>

          <Card style={styles.card}>
            <View style={styles.rowBetween}>
              <Text variant="titleMedium" style={[styles.sectionTitle, dk.text]}>
                Training &amp; Development
              </Text>
              <Button compact onPress={() => onNavigate?.('Training & Courses')}>
                View All
              </Button>
            </View>
            {courses.length === 0 ? (
              <Text style={[styles.mutedText, dk.muted]}>No training courses assigned.</Text>
            ) : (
              courses.slice(0, 3).map((c, idx) => {
                const prog =
                  typeof c.progress === 'number'
                    ? Math.max(0, Math.min(1, c.progress > 1 ? c.progress / 100 : c.progress))
                    : 0;
                return (
                  <View key={c.id || idx} style={{ marginBottom: 10 }}>
                    <Text style={[styles.listText, dk.text]}>{c.title || c.courseName || 'Course'}</Text>
                    <ProgressBar progress={prog} color={dk.primary ? '#93C5FD' : colors.primary} style={[styles.progress, dk.track]} />
                  </View>
                );
              })
            )}
          </Card>

          <Card style={styles.card}>
            <View style={styles.rowBetween}>
              <Text variant="titleMedium" style={[styles.sectionTitle, dk.text]}>
                Performance History
              </Text>
              <Button compact onPress={() => onNavigate?.('Performance Reviews')}>
                View All
              </Button>
            </View>
            {reviews.length === 0 ? (
              <Text style={[styles.mutedText, dk.muted]}>No performance reviews recorded yet.</Text>
            ) : (
              reviews.slice(0, 3).map((r, idx) => (
                <View key={r.id || idx} style={styles.listRow}>
                  <Ionicons name="star-outline" size={16} color={dk.warning ? '#FCD34D' : '#D97706'} />
                  <Text style={[styles.listText, dk.text]}>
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
  emptyCard: { alignItems: 'center', paddingVertical: 32, gap: 8, borderRadius: radius.lg },
  heroCard: {
    backgroundColor: colors.navy,
    borderRadius: radius.lg,
    padding: 18,
    marginBottom: 14,
  },
  heroEyebrow: { color: '#93C5FD', letterSpacing: 1, fontWeight: '700' },
  heroTitle: { color: '#FFFFFF', fontWeight: '700', marginTop: 4 },
  heroSub: { color: '#CBD5E1', marginTop: 4 },
  card: { marginBottom: 12, borderRadius: radius.lg, padding: 16 },
  sectionTitle: { color: colors.text, fontWeight: '700', marginBottom: 10 },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 10 },
  chip: { backgroundColor: '#EFF6FF' },
  addRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8 },
  input: { flex: 1, backgroundColor: '#FFFFFF' },
  listRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  listText: { flex: 1, color: colors.text, fontSize: 14 },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  progress: { height: 6, borderRadius: radius.sm, marginTop: 6, backgroundColor: '#E2E8F0' },
  mutedText: { color: colors.textMuted },
  errorText: { color: colors.danger, textAlign: 'center' },
});
