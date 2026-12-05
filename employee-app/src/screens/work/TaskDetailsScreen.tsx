import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Button, Chip, Text } from 'react-native-paper';
import { Card, ScreenShell } from '../../components/AppUI';
import { colors, radius } from '../../theme/tokens';

export default function TaskDetailsScreen({
  onBack,
  onNavigate,
}: {
  onBack?: () => void;
  onNavigate?: (s: string) => void;
}) {
  return (
    <ScreenShell title="Task Details" subtitle="TSK-104 • Sprint 14" onBack={onBack}>
      <Card style={styles.card}>
        <View style={styles.row}>
          <Chip compact style={styles.chip} textStyle={styles.chipText}>
            High Priority • 5 Pts
          </Chip>
          <Chip compact style={styles.activeChip} textStyle={styles.activeText}>
            In Progress
          </Chip>
        </View>
        <Text variant="titleLarge" style={styles.title}>
          Upgrade Employee App to MD3
        </Text>
        <Text variant="bodyMedium" style={styles.desc}>
          Upgrade Auth, Attendance, Home, Support, and Work screens using react-native-paper MD3
          components without breaking existing navigation.
        </Text>
      </Card>

      <Button
        mode="contained"
        icon="progress-check"
        onPress={() => onNavigate?.('Update Task Status')}
        style={styles.btn}
        contentStyle={styles.btnContent}
      >
        Update Task Status
      </Button>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  card: { gap: 10 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  chip: { backgroundColor: colors.dangerLight },
  chipText: { fontSize: 11, fontWeight: '700', color: colors.danger },
  activeChip: { backgroundColor: colors.primaryLight },
  activeText: { fontSize: 11, fontWeight: '700', color: colors.primary },
  title: { fontWeight: '900', color: colors.navy },
  desc: { color: colors.textSecondary, lineHeight: 20 },
  btn: { borderRadius: radius.md },
  btnContent: { height: 48 },
});
