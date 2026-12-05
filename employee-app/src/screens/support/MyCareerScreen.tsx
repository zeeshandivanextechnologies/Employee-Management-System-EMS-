import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Button, Chip, ProgressBar, SegmentedButtons, Text } from 'react-native-paper';
import { Card, ScreenShell } from '../../components/AppUI';
import { colors, radius } from '../../theme/tokens';

const INTERNAL_JOBS = [
  {
    id: 'JOB-201',
    title: 'Senior Frontend Engineer (React Native)',
    dept: 'Engineering • Bengaluru / Hybrid',
    exp: '3+ Years',
  },
  {
    id: 'JOB-204',
    title: 'Tech Lead - Platform Services',
    dept: 'Engineering • Remote',
    exp: '5+ Years',
  },
];

const SKILLS = [
  { name: 'System Design & Architecture', progress: 0.75, target: 'Q1 2027' },
  { name: 'TypeScript & React Native Performance', progress: 0.9, target: 'Completed' },
  { name: 'Cloud & Kubernetes Basics', progress: 0.45, target: 'Q2 2027' },
];

export default function MyCareerScreen({ onBack }: { onBack?: () => void }) {
  const [tab, setTab] = useState('jobs');
  const [applied, setApplied] = useState<string[]>([]);

  const handleApply = (id: string) => {
    if (!applied.includes(id)) {
      setApplied((prev) => [...prev, id]);
    }
  };

  return (
    <ScreenShell
      title="My Career"
      subtitle="Internal openings, skill roadmap & growth"
      onBack={onBack}
    >
      <SegmentedButtons
        value={tab}
        onValueChange={setTab}
        buttons={[
          { value: 'jobs', label: 'Internal Jobs' },
          { value: 'skills', label: 'Skill Plan' },
        ]}
      />

      {tab === 'jobs' ? (
        INTERNAL_JOBS.map((job) => {
          const isApplied = applied.includes(job.id);
          return (
            <Card key={job.id} style={styles.card}>
              <View style={styles.row}>
                <Chip compact style={styles.chip} textStyle={styles.chipText}>
                  {job.id}
                </Chip>
                <Text variant="labelSmall" style={styles.exp}>
                  {job.exp}
                </Text>
              </View>
              <Text variant="titleMedium" style={styles.title}>
                {job.title}
              </Text>
              <Text variant="bodySmall" style={styles.meta}>
                {job.dept}
              </Text>
              <Button
                mode={isApplied ? 'outlined' : 'contained'}
                disabled={isApplied}
                onPress={() => handleApply(job.id)}
                style={styles.btn}
              >
                {isApplied ? 'Application Submitted ✓' : 'Apply Internally'}
              </Button>
            </Card>
          );
        })
      ) : (
        <Card style={styles.card}>
          <Text variant="titleSmall" style={styles.sectionTitle}>
            Career &amp; Skill Development Plan
          </Text>
          {SKILLS.map((s) => (
            <View key={s.name} style={styles.skillItem}>
              <View style={styles.row}>
                <Text variant="bodyMedium" style={styles.skillName}>
                  {s.name}
                </Text>
                <Text variant="labelSmall" style={styles.target}>
                  {s.target}
                </Text>
              </View>
              <ProgressBar
                progress={s.progress}
                color={colors.primary}
                style={styles.progress}
              />
            </View>
          ))}
        </Card>
      )}
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  card: { gap: 10 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  chip: { backgroundColor: colors.primaryLight },
  chipText: { fontSize: 11, fontWeight: '700', color: colors.primary },
  exp: { color: colors.textSecondary, fontWeight: '700' },
  title: { fontWeight: '800', color: colors.text },
  meta: { color: colors.textSecondary },
  btn: { borderRadius: radius.md, marginTop: 4 },
  sectionTitle: { fontWeight: '800', color: colors.navy, marginBottom: 4 },
  skillItem: { gap: 6, paddingVertical: 6 },
  skillName: { fontWeight: '700', color: colors.text, flex: 1 },
  target: { color: colors.primary, fontWeight: '700' },
  progress: { height: 6, borderRadius: radius.pill, backgroundColor: colors.primaryLight },
});
