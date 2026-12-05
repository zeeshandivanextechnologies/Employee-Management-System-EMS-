import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Button, Chip, ProgressBar, Text } from 'react-native-paper';
import { Card, ScreenShell } from '../../components/AppUI';
import { colors, radius } from '../../theme/tokens';

const MILESTONES = [
  { name: 'Auth & MD3 Theme Upgrade', status: 'Completed' },
  { name: 'Attendance & Leave Modules', status: 'Completed' },
  { name: 'Meetings & HR Requests API', status: 'In Progress' },
];

export default function ProjectDetailsScreen({
  onBack,
  onNavigate,
}: {
  onBack?: () => void;
  onNavigate?: (s: string) => void;
}) {
  return (
    <ScreenShell title="Project Details" subtitle="Milestones, team & sprint progress" onBack={onBack}>
      <Card style={styles.card}>
        <Chip compact style={styles.chip} textStyle={styles.chipText}>
          Sprint 14 • Active
        </Chip>
        <Text variant="titleLarge" style={styles.title}>
          EMS Mobile &amp; HR Portal v2.4
        </Text>
        <Text variant="bodySmall" style={styles.meta}>
          Lead: Priya Nair • Team: 6 Engineers • 78% Complete
        </Text>
        <ProgressBar progress={0.78} color={colors.primary} style={styles.progress} />
      </Card>

      <Card style={styles.card}>
        <Text variant="titleSmall" style={styles.section}>
          Project Milestones
        </Text>
        {MILESTONES.map((m) => {
          const done = m.status === 'Completed';
          return (
            <View key={m.name} style={styles.mRow}>
              <Text variant="bodyMedium" style={styles.mName}>
                {m.name}
              </Text>
              <Chip
                compact
                style={{ backgroundColor: done ? colors.successLight : colors.warningLight }}
                textStyle={{
                  fontSize: 11,
                  fontWeight: '700',
                  color: done ? colors.success : colors.warning,
                }}
              >
                {m.status}
              </Chip>
            </View>
          );
        })}
      </Card>

      <Button
        mode="contained"
        icon="checkbox-marked-outline"
        onPress={() => onNavigate?.('My Tasks')}
        style={styles.btn}
        contentStyle={styles.btnContent}
      >
        View Project Tasks
      </Button>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  card: { gap: 10 },
  chip: { alignSelf: 'flex-start', backgroundColor: colors.primaryLight },
  chipText: { fontSize: 11, fontWeight: '700', color: colors.primary },
  title: { fontWeight: '900', color: colors.navy },
  meta: { color: colors.textSecondary, fontWeight: '600' },
  progress: { height: 7, borderRadius: radius.pill, backgroundColor: colors.surfaceAlt },
  section: { fontWeight: '800', color: colors.navy },
  mRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 4 },
  mName: { flex: 1, fontWeight: '600', color: colors.text },
  btn: { borderRadius: radius.md },
  btnContent: { height: 48 },
});
