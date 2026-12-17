import React, { useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { Button, Switch, Text, TextInput } from 'react-native-paper';
import { Card, ScreenShell } from '../../components/AppUI';
import { colors, radius } from '../../theme/tokens';
import { useDarkOverrides } from '../../theme/darkStyles';
import { apiClient } from '../../config/api';

export default function AddWorkLogScreen({
  onBack,
  employeeId = '',
  employeeName = '',
}: {
  onBack?: () => void;
  employeeId?: string;
  employeeName?: string;
}) {
  const dk = useDarkOverrides();
  const [project, setProject] = useState('');
  const [task, setTask] = useState('');
  const [hours, setHours] = useState('');
  const [billable, setBillable] = useState(true);
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleSave = async () => {
    if (!project.trim() || !task.trim()) {
      setError('Project and Task description are required');
      return;
    }
    setError('');
    setSaving(true);
    try {
      const res = await apiClient.post('/timesheets', {
        employeeId,
        employeeName,
        projectName: project.trim(),
        taskName: task.trim(),
        totalHours: Number(hours) || 1,
        billable,
        date: new Date().toISOString().slice(0, 10),
      });
      if (res.status < 200 || res.status >= 300) {
        const d = res.data || {};
        setError(d?.error || d?.message || 'Failed to save work log');
        return;
      }
      setSaved(true);
    } catch {
      setError('Unable to reach backend server');
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScreenShell title="Add Work Log" subtitle="Log project & task hours" onBack={onBack}>
      <Card style={styles.card}>
        <TextInput
          mode="outlined"
          label="Project"
          value={project}
          onChangeText={setProject}
          outlineStyle={[styles.outline, dk.soft && { borderColor: '#334155' }]}
          style={[styles.input, dk.input]}
        />
        <TextInput
          mode="outlined"
          label="Task / Work Description"
          value={task}
          onChangeText={setTask}
          placeholder="e.g., Upgraded Attendance & Work screens"
          outlineStyle={[styles.outline, dk.soft && { borderColor: '#334155' }]}
          style={[styles.input, dk.input]}
        />
        <TextInput
          mode="outlined"
          label="Hours Worked"
          value={hours}
          onChangeText={setHours}
          keyboardType="decimal-pad"
          outlineStyle={[styles.outline, dk.soft && { borderColor: '#334155' }]}
          style={[styles.input, dk.input]}
        />

        <View style={styles.switchRow}>
          <Text variant="titleSmall" style={[styles.switchLabel, dk.text]}>
            Billable Hours
          </Text>
          <Switch value={billable} onValueChange={setBillable} color={colors.primary} />
        </View>

        {error ? (
          <View style={[styles.successBox, dk.soft && { backgroundColor: '#450A0A' }]}>
            <Text style={[styles.successText, dk.danger]}>{error}</Text>
          </View>
        ) : null}

        {saved ? (
          <View style={[styles.successBox, dk.soft && { backgroundColor: '#052E2B' }]}>
            <Text style={[styles.successText, dk.success]}>✓ Work log added ({hours}h)</Text>
          </View>
        ) : null}

        <Button
          mode="contained"
          loading={saving}
          disabled={saving}
          onPress={handleSave}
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
