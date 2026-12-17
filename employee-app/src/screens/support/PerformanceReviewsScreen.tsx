import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Chip, ProgressBar, Text } from 'react-native-paper';
import { Card, ScreenShell } from '../../components/AppUI';
import { colors, radius } from '../../theme/tokens';
import { useDarkOverrides } from '../../theme/darkStyles';

const GOALS = [
  { title: 'Deliver EMS Mobile v2.4 UI', progress: 0.85, kpi: 'On Track' },
  { title: 'Reduce API Latency by 20%', progress: 0.7, kpi: 'On Track' },
  { title: 'Complete Security Certification', progress: 0.5, kpi: 'In Progress' },
];

export default function PerformanceReviewsScreen({ onBack }: { onBack?: () => void }) {
  const dk = useDarkOverrides();
  return (
    <ScreenShell title="Performance & Goals" subtitle="KPIs, KRAs & appraisal cycles" onBack={onBack}>
      <Card style={[styles.summaryCard, dk.soft && { backgroundColor: '#1E293B' }]}>
        <Text variant="labelSmall" style={[styles.label, dk.primary]}>
          CURRENT APPRAISAL CYCLE (2026)
        </Text>
        <Text variant="headlineSmall" style={[styles.rating, dk.text]}>
          4.4 / 5.0 • Exceeds Expectations
        </Text>
      </Card>

      {GOALS.map((g) => (
        <Card key={g.title} style={styles.card}>
          <View style={styles.row}>
            <Text variant="titleSmall" style={[styles.title, dk.text]}>
              {g.title}
            </Text>
            <Chip compact style={[styles.chip, dk.soft]} textStyle={[styles.chipText, dk.success]}>
              {g.kpi}
            </Chip>
          </View>
          <ProgressBar progress={g.progress} color={dk.primary ? '#93C5FD' : colors.primary} style={[styles.progress, dk.track]} />
        </Card>
      ))}
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  summaryCard: { backgroundColor: colors.primaryLight, gap: 4 },
  label: { color: colors.primary, fontWeight: '800' },
  rating: { color: colors.navy, fontWeight: '900' },
  card: { gap: 10 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  title: { fontWeight: '800', color: colors.navy, flex: 1 },
  chip: { backgroundColor: colors.successLight },
  chipText: { fontSize: 11, fontWeight: '700', color: colors.success },
  progress: { height: 6, borderRadius: radius.pill, backgroundColor: colors.surfaceAlt },
});
