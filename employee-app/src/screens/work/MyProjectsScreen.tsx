import React from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { Chip, ProgressBar, Text } from 'react-native-paper';
import { Card, ScreenShell } from '../../components/AppUI';
import { colors, radius } from '../../theme/tokens';

const PROJECTS = [
  {
    name: 'EMS Mobile & HR Portal v2.4',
    client: 'Internal • Product',
    sprint: 'Sprint 14',
    progress: 0.78,
    status: 'Active',
  },
  {
    name: 'FinPay Enterprise Gateway',
    client: 'FinCorp Ltd.',
    sprint: 'Sprint 09',
    progress: 0.55,
    status: 'Active',
  },
];

export default function MyProjectsScreen({
  onBack,
  onNavigate,
}: {
  onBack?: () => void;
  onNavigate?: (s: string) => void;
}) {
  return (
    <ScreenShell title="My Projects" subtitle="Active sprints, clients & progress" onBack={onBack}>
      {PROJECTS.map((p) => (
        <TouchableOpacity
          key={p.name}
          onPress={() => onNavigate?.('Project Details')}
          activeOpacity={0.8}
        >
          <Card style={styles.card}>
            <View style={styles.row}>
              <Chip compact style={styles.chip} textStyle={styles.chipText}>
                {p.sprint}
              </Chip>
              <Chip compact style={styles.okChip} textStyle={styles.okText}>
                {p.status}
              </Chip>
            </View>
            <Text variant="titleMedium" style={styles.title}>
              {p.name}
            </Text>
            <Text variant="bodySmall" style={styles.meta}>
              Client: {p.client} • {Math.round(p.progress * 100)}% Complete
            </Text>
            <ProgressBar progress={p.progress} color={colors.primary} style={styles.progress} />
          </Card>
        </TouchableOpacity>
      ))}
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  card: { gap: 8 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  chip: { backgroundColor: colors.primaryLight },
  chipText: { fontSize: 11, fontWeight: '700', color: colors.primary },
  okChip: { backgroundColor: colors.successLight },
  okText: { fontSize: 11, fontWeight: '700', color: colors.success },
  title: { fontWeight: '800', color: colors.navy },
  meta: { color: colors.textSecondary, fontWeight: '600' },
  progress: { height: 6, borderRadius: radius.pill, backgroundColor: colors.surfaceAlt },
});
