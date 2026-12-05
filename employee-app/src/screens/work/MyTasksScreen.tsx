import React, { useState } from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { Chip, SegmentedButtons, Text } from 'react-native-paper';
import { Card, ScreenShell } from '../../components/AppUI';
import { colors } from '../../theme/tokens';

const TASKS = [
  { id: 'TSK-104', title: 'Upgrade Employee App to MD3', sprint: 'Sprint 14', priority: 'High', status: 'In Progress' },
  { id: 'TSK-108', title: 'Integrate Meetings API', sprint: 'Sprint 14', priority: 'Medium', status: 'Done' },
  { id: 'TSK-112', title: 'Add Timesheet Billable Filter', sprint: 'Sprint 14', priority: 'Low', status: 'Pending' },
];

export default function MyTasksScreen({
  onBack,
  onNavigate,
}: {
  onBack?: () => void;
  onNavigate?: (s: string) => void;
}) {
  const [filter, setFilter] = useState('All');
  const filtered = TASKS.filter((t) => filter === 'All' || t.status === filter);

  return (
    <ScreenShell title="My Tasks" subtitle="Sprint tasks, bugs & daily updates" onBack={onBack}>
      <SegmentedButtons
        value={filter}
        onValueChange={setFilter}
        buttons={[
          { value: 'All', label: 'All' },
          { value: 'Pending', label: 'Pending' },
          { value: 'In Progress', label: 'Active' },
          { value: 'Done', label: 'Done' },
        ]}
      />

      {filtered.map((t) => {
        const bg =
          t.status === 'Done'
            ? colors.successLight
            : t.status === 'In Progress'
            ? colors.primaryLight
            : colors.warningLight;
        const fg =
          t.status === 'Done'
            ? colors.success
            : t.status === 'In Progress'
            ? colors.primary
            : colors.warning;

        return (
          <TouchableOpacity
            key={t.id}
            onPress={() => onNavigate?.('Task Details')}
            activeOpacity={0.8}
          >
            <Card style={styles.card}>
              <View style={styles.row}>
                <Text variant="labelSmall" style={styles.id}>
                  {t.id} • {t.sprint} • {t.priority}
                </Text>
                <Chip compact style={{ backgroundColor: bg }} textStyle={{ fontSize: 11, fontWeight: '700', color: fg }}>
                  {t.status}
                </Chip>
              </View>
              <Text variant="titleSmall" style={styles.title}>
                {t.title}
              </Text>
            </Card>
          </TouchableOpacity>
        );
      })}
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  card: { gap: 8 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  id: { color: colors.textMuted, fontWeight: '700' },
  title: { fontWeight: '800', color: colors.navy },
});
