import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Chip, ProgressBar, Text } from 'react-native-paper';
import { Card, ScreenShell } from '../../components/AppUI';
import { colors, radius } from '../../theme/tokens';

const COURSES = [
  { title: 'OWASP Secure Coding & AppSec', progress: 0.8, status: 'In Progress' },
  { title: 'React Native Performance & Architecture', progress: 1.0, status: 'Certified' },
  { title: 'POSH & Workplace Compliance 2026', progress: 0.4, status: 'Assigned' },
];

export default function TrainingCoursesScreen({ onBack }: { onBack?: () => void }) {
  return (
    <ScreenShell title="Training & Courses" subtitle="Assigned learning & certifications" onBack={onBack}>
      {COURSES.map((c) => {
        const isDone = c.status === 'Certified';
        return (
          <Card key={c.title} style={styles.card}>
            <View style={styles.row}>
              <Text variant="titleSmall" style={styles.title}>
                {c.title}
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
                {c.status}
              </Chip>
            </View>
            <ProgressBar
              progress={c.progress}
              color={isDone ? colors.success : colors.primary}
              style={styles.progress}
            />
          </Card>
        );
      })}
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  card: { gap: 10 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  title: { fontWeight: '800', color: colors.navy, flex: 1 },
  progress: { height: 6, borderRadius: radius.pill, backgroundColor: colors.surfaceAlt },
});
