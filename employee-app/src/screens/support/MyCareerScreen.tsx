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

const BASE_URL =
  Platform.OS === 'web' ? 'http://localhost:5000/api/v1' : 'http://192.168.1.8:5000/api/v1';

export default function MyCareerScreen({
  onBack,
  onNavigate,
}: {
  onBack?: () => void;
  onNavigate?: (s: string) => void;
}) {
  const empCode = (globalThis as any).__emsEmployeeCode || 'EMP001';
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
          fetch(`${BASE_URL}/account/employee-profile?employeeCode=${encodeURIComponent(empCode)}`),
          fetch(`${BASE_URL}/training`),
          fetch(`${BASE_URL}/performance`),
        ]);

        const profJson = await profRes.json().catch(() => ({}));
        const trainJson = await trainRes.json().catch(() => ({}));
        const perfJson = await perfRes.json().catch(() => ({}));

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
    await fetch(`${BASE_URL}/account/employee-settings`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ employeeCode: empCode, settings: { skills: next } }),
    }).catch(() => {});
  };

  const handleAddGoal = async () => {
    const val = newGoal.trim();
    if (!val) return;
    const next = [...goals, val];
    setGoals(next);
    setNewGoal('');
    await fetch(`${BASE_URL}/account/employee-settings`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ employeeCode: empCode, settings: { goals: next } }),
    }).catch(() => {});
  };

  return (
    <ScreenShell title="My Career" subtitle="Growth, skills, training & reviews" onBack={onBack}>
      {loading ? (
        <View style={styles.centerBox}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.mutedText}>Loading career profile...</Text>
        </View>
      ) : error ? (
        <Card style={styles.emptyCard}>
          <Ionicons name="alert-circle-outline" size={32} color={colors.danger} />
          <Text style={styles.errorText}>{error}</Text>
        </Card>
      ) : (
        <>
          <Surface elevation={2} style={styles.heroCard}>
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
            <Text variant="titleMedium" style={styles.sectionTitle}>
              Skills &amp; Competencies
            </Text>
            <View style={styles.chipWrap}>
              {skills.length === 0 ? (
                <Text style={styles.mutedText}>No skills added yet.</Text>
              ) : (
                skills.map((s, idx) => (
                  <Chip key={`${s}-${idx}`} compact style={styles.chip}>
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
                style={styles.input}
              />
              <Button mode="contained" compact onPress={handleAddSkill}>
                Add
              </Button>
            </View>
          </Card>

          <Card style={styles.card}>
            <Text variant="titleMedium" style={styles.sectionTitle}>
              My Career Goals
            </Text>
            {goals.length === 0 ? (
              <Text style={styles.mutedText}>No career goals added yet.</Text>
            ) : (
              goals.map((g, idx) => (
                <View key={`${g}-${idx}`} style={styles.listRow}>
                  <Ionicons name="flag-outline" size={16} color={colors.primary} />
                  <Text style={styles.listText}>{g}</Text>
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
                style={styles.input}
              />
              <Button mode="contained" compact onPress={handleAddGoal}>
                Add
              </Button>
            </View>
          </Card>

          <Card style={styles.card}>
            <View style={styles.rowBetween}>
              <Text variant="titleMedium" style={styles.sectionTitle}>
                Training &amp; Development
              </Text>
              <Button compact onPress={() => onNavigate?.('Training & Courses')}>
                View All
              </Button>
            </View>
            {courses.length === 0 ? (
              <Text style={styles.mutedText}>No training courses assigned.</Text>
            ) : (
              courses.slice(0, 3).map((c, idx) => {
                const prog =
                  typeof c.progress === 'number'
                    ? Math.max(0, Math.min(1, c.progress > 1 ? c.progress / 100 : c.progress))
                    : 0;
                return (
                  <View key={c.id || idx} style={{ marginBottom: 10 }}>
                    <Text style={styles.listText}>{c.title || c.courseName || 'Course'}</Text>
                    <ProgressBar progress={prog} color={colors.primary} style={styles.progress} />
                  </View>
                );
              })
            )}
          </Card>

          <Card style={styles.card}>
            <View style={styles.rowBetween}>
              <Text variant="titleMedium" style={styles.sectionTitle}>
                Performance History
              </Text>
              <Button compact onPress={() => onNavigate?.('Performance Reviews')}>
                View All
              </Button>
            </View>
            {reviews.length === 0 ? (
              <Text style={styles.mutedText}>No performance reviews recorded yet.</Text>
            ) : (
              reviews.slice(0, 3).map((r, idx) => (
                <View key={r.id || idx} style={styles.listRow}>
                  <Ionicons name="star-outline" size={16} color="#D97706" />
                  <Text style={styles.listText}>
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
