import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Chip, Text } from 'react-native-paper';
import { Card, ScreenShell } from '../../components/AppUI';
import { colors } from '../../theme/tokens';

const ASSETS = [
  { name: 'MacBook Pro 14" M3', tag: 'AST-1092', type: 'Laptop', status: 'Assigned' },
  { name: 'Dell 27" 4K Monitor', tag: 'AST-1104', type: 'Hardware', status: 'Assigned' },
  { name: 'JetBrains & Figma Pro', tag: 'LIC-442', type: 'Software License', status: 'Active' },
];

export default function MyAssetsScreen({ onBack }: { onBack?: () => void }) {
  return (
    <ScreenShell title="My Assets & Licenses" subtitle="Assigned hardware & software" onBack={onBack}>
      {ASSETS.map((a) => (
        <Card key={a.tag} style={styles.card}>
          <View style={styles.row}>
            <Text variant="labelSmall" style={styles.tag}>
              {a.tag} • {a.type}
            </Text>
            <Chip compact style={styles.chip} textStyle={styles.chipText}>
              {a.status}
            </Chip>
          </View>
          <Text variant="titleSmall" style={styles.name}>
            {a.name}
          </Text>
        </Card>
      ))}
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  card: { gap: 8 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  tag: { color: colors.textMuted, fontWeight: '700' },
  chip: { backgroundColor: colors.successLight },
  chipText: { fontSize: 11, fontWeight: '700', color: colors.success },
  name: { fontWeight: '800', color: colors.navy },
});
