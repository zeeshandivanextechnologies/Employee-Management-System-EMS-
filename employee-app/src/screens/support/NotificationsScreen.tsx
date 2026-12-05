import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Chip, SegmentedButtons, Text } from 'react-native-paper';
import { Card, ScreenShell } from '../../components/AppUI';
import { colors } from '../../theme/tokens';

const ITEMS = [
  { title: 'Leave Request Approved', category: 'Leave', time: '10m ago', unread: true },
  { title: 'Sprint Planning at 4:00 PM', category: 'Tasks', time: '1h ago', unread: true },
  { title: 'November Payslip Available', category: 'Payroll', time: 'Yesterday', unread: false },
];

export default function NotificationsScreen({ onBack }: { onBack?: () => void }) {
  const [filter, setFilter] = useState('All');
  const filtered = ITEMS.filter((n) => filter === 'All' || n.category === filter);

  return (
    <ScreenShell title="Notifications" subtitle="Approvals, tasks & payroll alerts" onBack={onBack}>
      <SegmentedButtons
        value={filter}
        onValueChange={setFilter}
        buttons={[
          { value: 'All', label: 'All' },
          { value: 'Leave', label: 'Leave' },
          { value: 'Tasks', label: 'Tasks' },
          { value: 'Payroll', label: 'Payroll' },
        ]}
      />
      {filtered.map((n, i) => (
        <Card key={i} style={styles.card}>
          <View style={styles.row}>
            <Chip compact style={styles.chip} textStyle={styles.chipText}>
              {n.category}
            </Chip>
            <Text variant="labelSmall" style={styles.time}>
              {n.unread ? '● New • ' : ''}
              {n.time}
            </Text>
          </View>
          <Text variant="titleSmall" style={styles.title}>
            {n.title}
          </Text>
        </Card>
      ))}
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  card: { gap: 8 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  chip: { backgroundColor: colors.primaryLight },
  chipText: { fontSize: 11, fontWeight: '700', color: colors.primary },
  time: { color: colors.textMuted, fontWeight: '600' },
  title: { fontWeight: '800', color: colors.navy },
});
