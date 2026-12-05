import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Button, Chip, Text } from 'react-native-paper';
import { Card, ScreenShell } from '../../components/AppUI';
import { colors, radius } from '../../theme/tokens';

const LOGS = [
  { project: 'EMS Mobile v2.4', task: 'MD3 UI Upgrade', hours: '6.5h', billable: true },
  { project: 'FinPay Gateway', task: 'API Latency Fix', hours: '2.0h', billable: true },
  { project: 'Internal', task: 'Sprint Planning & Sync', hours: '1.0h', billable: false },
];

export default function TimesheetScreen({
  onBack,
  onNavigate,
}: {
  onBack?: () => void;
  onNavigate?: (s: string) => void;
}) {
  return (
    <ScreenShell title="Timesheet" subtitle="Billable & non-billable work logs" onBack={onBack}>
      <View style={styles.statsRow}>
        <Card style={styles.statCard}>
          <Text variant="headlineSmall" style={[styles.statVal, { color: colors.primary }]}>
            38.5h
          </Text>
          <Text variant="labelSmall" style={styles.statLabel}>
            Weekly Total
          </Text>
        </Card>
        <Card style={styles.statCard}>
          <Text variant="headlineSmall" style={[styles.statVal, { color: colors.success }]}>
            32.0h
          </Text>
          <Text variant="labelSmall" style={styles.statLabel}>
            Billable
          </Text>
        </Card>
      </View>

      <Button
        mode="contained"
        icon="plus"
        onPress={() => onNavigate?.('Add Work Log')}
        style={styles.btn}
        contentStyle={styles.btnContent}
      >
        Add Work Log
      </Button>

      {LOGS.map((l, i) => (
        <Card key={i} style={styles.card}>
          <View style={styles.row}>
            <Text variant="titleSmall" style={styles.project}>
              {l.project}
            </Text>
            <Chip
              compact
              style={{ backgroundColor: l.billable ? colors.successLight : colors.surfaceAlt }}
              textStyle={{
                fontSize: 11,
                fontWeight: '700',
                color: l.billable ? colors.success : colors.textSecondary,
              }}
            >
              {l.billable ? 'Billable' : 'Non-Billable'}
            </Chip>
          </View>
          <View style={styles.row}>
            <Text variant="bodySmall" style={styles.task}>
              {l.task}
            </Text>
            <Text variant="titleSmall" style={styles.hours}>
              {l.hours}
            </Text>
          </View>
        </Card>
      ))}
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  statsRow: { flexDirection: 'row', gap: 10 },
  statCard: { flex: 1, alignItems: 'center', paddingVertical: 14, gap: 2 },
  statVal: { fontWeight: '900' },
  statLabel: { color: colors.textSecondary, fontWeight: '700' },
  btn: { borderRadius: radius.md },
  btnContent: { height: 48 },
  card: { gap: 8 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  project: { fontWeight: '800', color: colors.navy },
  task: { color: colors.textSecondary, fontWeight: '600' },
  hours: { color: colors.primary, fontWeight: '900' },
});
