import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Button, Chip, Text, TextInput } from 'react-native-paper';
import { Card, ScreenShell } from '../../components/AppUI';
import { colors, radius } from '../../theme/tokens';

const STATUSES = ['To Do', 'In Progress', 'In Review', 'Completed'];

export default function UpdateTaskStatusScreen({ onBack }: { onBack?: () => void }) {
  const [status, setStatus] = useState('In Progress');
  const [note, setNote] = useState('');
  const [saved, setSaved] = useState(false);

  return (
    <ScreenShell title="Update Task Status" subtitle="Daily standup & sprint progress" onBack={onBack}>
      <Card style={styles.card}>
        <Text variant="titleSmall" style={styles.label}>
          Select Status
        </Text>
        <View style={styles.chipWrap}>
          {STATUSES.map((s) => (
            <Chip
              key={s}
              selected={status === s}
              onPress={() => setStatus(s)}
              style={[styles.chip, status === s && styles.chipActive]}
              textStyle={[styles.chipText, status === s && styles.chipTextActive]}
            >
              {s}
            </Chip>
          ))}
        </View>

        <TextInput
          mode="outlined"
          label="Daily Work Update / Comment"
          value={note}
          onChangeText={setNote}
          multiline
          numberOfLines={3}
          placeholder="What did you complete or any blockers?"
          outlineStyle={styles.outline}
          style={styles.input}
        />

        {saved ? (
          <View style={styles.successBox}>
            <Text style={styles.successText}>✓ Task status updated to {status}</Text>
          </View>
        ) : null}

        <Button
          mode="contained"
          onPress={() => setSaved(true)}
          style={styles.btn}
          contentStyle={styles.btnContent}
        >
          Save Update
        </Button>
      </Card>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  card: { gap: 14 },
  label: { fontWeight: '800', color: colors.navy },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { backgroundColor: colors.surfaceAlt },
  chipActive: { backgroundColor: colors.primaryLight },
  chipText: { fontSize: 12, color: colors.textSecondary },
  chipTextActive: { color: colors.primary, fontWeight: '700' },
  input: { backgroundColor: colors.surface },
  outline: { borderRadius: radius.md },
  successBox: { backgroundColor: colors.successLight, padding: 12, borderRadius: radius.md },
  successText: { color: colors.success, fontWeight: '800', fontSize: 13 },
  btn: { borderRadius: radius.md, marginTop: 4 },
  btnContent: { height: 48 },
});
