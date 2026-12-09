import React, { useEffect, useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { ActivityIndicator, Chip, ProgressBar, Text } from 'react-native-paper';
import { Card, ScreenShell } from '../../components/AppUI';
import { colors, radius } from '../../theme/tokens';

const BASE_URL =
  Platform.OS === 'web' ? 'http://localhost:5000/api/v1' : 'http://192.168.1.8:5000/api/v1';

interface CourseItem {
  id?: string;
  title?: string;
  courseName?: string;
  progress?: number;
  status?: string;
}

export default function TrainingCoursesScreen({ onBack }: { onBack?: () => void }) {
  const [courses, setCourses] = useState<CourseItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    const loadCourses = async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await fetch(`${BASE_URL}/training`);
        const json = await res.json();
        const list: CourseItem[] = Array.isArray(json?.data)
          ? json.data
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
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.mutedText}>Loading courses...</Text>
        </View>
      ) : error ? (
        <Card style={styles.card}>
          <Text style={styles.errorText}>{error}</Text>
        </Card>
      ) : courses.length === 0 ? (
        <Card style={styles.card}>
          <Text style={styles.mutedText}>No training courses assigned.</Text>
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
                <Text variant="titleSmall" style={styles.title}>
                  {title}
                </Text>
                <Chip
                  compact
                  style={{ backgroundColor: isDone ? colors.successLight : colors.primaryLight }}
                  textStyle={{
                    fontSize: 11,
                    fontWeight: '700',
                    color: isDone ? colors.success : colors.primary,
                  }}
                >
                  {status}
                </Chip>
              </View>
              <ProgressBar
                progress={progressValue}
                color={isDone ? colors.success : colors.primary}
                style={styles.progress}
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
