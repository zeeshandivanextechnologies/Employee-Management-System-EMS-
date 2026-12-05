import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Button, Switch, Text, TextInput } from 'react-native-paper';
import { Card, ScreenShell } from '../../components/AppUI';
import { colors, radius } from '../../theme/tokens';

export default function AddWorkLogScreen({ onBack }: { onBack?: () => void }) {
  const [project, setProject] = useState('EMS Mobile v2.4');
  const [task, setTask] = useState('');
  const [hours, setHours] = useState('4.0');
  const [billable, setBillable] = useState(true);
  const [saved, setSaved] = useState(false);

  return (
    <ScreenShell title="Add Work Log" subtitle="Log project & task hours" onBack={onBack}>
      <Card style={styles.card}>
        <TextInput
          mode="outlined"
          label="Project"
          value={project}
          onChangeText={setProject}
          outlineStyle={styles.outline}
          style={styles.input}
        />
        <TextInput
          mode="outlined"
          label="Task / Work Description"
          value={task}
          onChangeText={setTask}
          placeholder="e.g., Upgraded Attendance & Work screens"
          outlineStyle={styles.outline}
          style={styles.input}
        />
        <TextInput
          mode="outlined"
          label="Hours Worked"
          value={hours}
          onChangeText={setHours}
          keyboardType="decimal-pad"
          outlineStyle={styles.outline}
          style={styles.input}
        />

        <View style={styles.switchRow}>
          <Text variant="titleSmall" style={styles.switchLabel}>
            Billable Hours
          </Text>
          <Switch value={billable} onValueChange={setBillable} color={colors.primary} />
        </View>

        {saved ? (
          <View style={styles.successBox}>
            <Text style={styles.successText}>✓ Work log added ({hours}h)</Text>
          </View>
        ) : null}

        <Button
          mode="contained"
          onPress={() => setSaved(true)}
          style={styles.btn}
          contentStyle={styles.btnContent}
        >
          Save Work Log
        </Button>
      </Card>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  card: { gap: 14 },
  input: { backgroundColor: colors.surface },
  outline: { borderRadius: radius.md },
  switchRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  switchLabel: { fontWeight: '800', color: colors.navy },
  successBox: { backgroundColor: colors.successLight, padding: 12, borderRadius: radius.md },
  successText: { color: colors.success, fontWeight: '800', fontSize: 13 },
  btn: { borderRadius: radius.md, marginTop: 4 },
  btnContent: { height: 48 },
});
