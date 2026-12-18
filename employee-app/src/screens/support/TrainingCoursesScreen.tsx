import React, { useEffect, useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { ActivityIndicator, Chip, ProgressBar, Text } from 'react-native-paper';
import { Card, ScreenShell } from '../../components/AppUI';
import { colors, radius } from '../../theme/tokens';
import { useDarkOverrides } from '../../theme/darkStyles';
import { apiClient } from '../../config/api';

interface CourseItem {
  id?: string;
  title?: string;
  courseName?: string;
  progress?: number;
  status?: string;
}

export default function TrainingCoursesScreen({ onBack }: { onBack?: () => void }) {
  const dk = useDarkOverrides();
  const [courses, setCourses] = useState<CourseItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    const loadCourses = async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await apiClient.get('/trainings');
        const json = res.data;
        const list: CourseItem[] = Array.isArray(json?.data)
          ? json.data
          : Array.isArray(json?.trainings)
            ? json.trainings
            : Array.isArray(json?.courses)
              ? json.courses
              : Array.isArray(json)
                ? json
                : [];

        if (active) {
          setCourses(list);
        }
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : 'Failed to load training courses');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadCourses();
    return () => {
      active = false;
    };
  }, []);

  return (
    <ScreenShell title="Training & Courses" subtitle="Assigned learning & certifications" onBack={onBack}>
      {loading ? (
        <View style={styles.centerBox}>
          <ActivityIndicator size="large" color={dk.primary ? '#93C5FD' : colors.primary} />
          <Text style={[styles.mutedText, dk.muted]}>Loading courses...</Text>
        </View>
      ) : error ? (
        <Card style={styles.card}>
          <Text style={[styles.errorText, dk.danger]}>{error}</Text>
        </Card>
      ) : courses.length === 0 ? (
        <Card style={styles.card}>
          <Text style={[styles.mutedText, dk.muted]}>No training courses assigned.</Text>
        </Card>
      ) : (
        courses.map((c, index) => {
          const title = c.title || c.courseName || `Course ${index + 1}`;
          const status = c.status || 'Assigned';
          const isDone = status.toLowerCase() === 'certified' || status.toLowerCase() === 'completed';
          const progressValue =
            typeof c.progress === 'number'
              ? Math.max(0, Math.min(1, c.progress > 1 ? c.progress / 100 : c.progress))
              : isDone
                ? 1
                : 0;

          return (
            <Card key={c.id || `${title}-${index}`} style={styles.card}>
              <View style={styles.row}>
                <Text variant="titleSmall" style={[styles.title, dk.text]}>
                  {title}
                </Text>
                <Chip
                  compact
                  style={{
                    backgroundColor: dk.soft
                      ? isDone ? '#064E3B' : '#1E293B'
                      : isDone ? colors.successLight : colors.primaryLight,
                  }}
                  textStyle={{
                    fontSize: 11,
                    fontWeight: '700',
                    color: dk.soft
                      ? isDone ? '#6EE7B7' : '#93C5FD'
                      : isDone ? colors.success : colors.primary,
                  }}
                >
                  {status}
                </Chip>
              </View>
              <ProgressBar
                progress={progressValue}
                color={dk.soft ? (isDone ? '#6EE7B7' : '#93C5FD') : (isDone ? colors.success : colors.primary)}
                style={[styles.progress, dk.track]}
              />
            </Card>
          );
        })
      )}
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  centerBox: { paddingVertical: 40, alignItems: 'center', gap: 10 },
  card: { gap: 10 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  title: { fontWeight: '800', color: colors.navy, flex: 1 },
  progress: { height: 6, borderRadius: radius.pill, backgroundColor: colors.surfaceAlt },
  mutedText: { color: colors.textMuted, textAlign: 'center' },
  errorText: { color: colors.danger, textAlign: 'center' },
});
