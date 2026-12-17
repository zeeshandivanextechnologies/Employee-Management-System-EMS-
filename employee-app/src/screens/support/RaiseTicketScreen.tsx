import React, { useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { Button, Chip, Text, TextInput } from 'react-native-paper';
import { Card, ScreenShell } from '../../components/AppUI';
import { colors, radius } from '../../theme/tokens';
import { useDarkOverrides } from '../../theme/darkStyles';
import { apiClient, getEmployeeCode } from '../../config/api';

const CATEGORIES = ['IT Support', 'Hardware', 'Software License', 'HR Query'];

export default function RaiseTicketScreen({ onBack }: { onBack?: () => void }) {
  const empCode = getEmployeeCode();
  const dk = useDarkOverrides();
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [subject, setSubject] = useState('');
  const [desc, setDesc] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  const handleSubmit = async () => {
    if (!subject.trim()) return;
    setSubmitting(true);
    try {
      const res = await apiClient.post('/support/tickets', {
        employeeCode: empCode,
        category,
        subject: subject.trim(),
        description: desc.trim(),
      });
      if (res.status >= 200 && res.status < 300) {
        setDone(true);
        setSubject('');
        setDesc('');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScreenShell title="Raise Ticket" subtitle="Submit IT or HR support request" onBack={onBack}>
      <Card style={styles.card}>
        <Text variant="titleSmall" style={[styles.label, dk.text]}>
          Category
        </Text>
        <View style={styles.chipWrap}>
          {CATEGORIES.map((c) => (
            <Chip
              key={c}
              selected={category === c}
              onPress={() => setCategory(c)}
              style={[
                styles.chip,
                dk.soft,
                category === c && styles.chipActive,
                category === c && dk.soft && { backgroundColor: '#1E293B', borderWidth: 1, borderColor: '#60A5FA' },
              ]}
              textStyle={[
                styles.chipText,
                dk.muted,
                category === c && styles.chipTextActive,
                category === c && dk.primary,
              ]}
            >
              {c}
            </Chip>
          ))}
        </View>
        <TextInput
          mode="outlined"
          label="Subject"
          value={subject}
          onChangeText={setSubject}
          outlineStyle={[styles.outline, dk.soft && { borderColor: '#334155' }]}
          style={[styles.input, dk.input]}
        />
        <TextInput
          mode="outlined"
          label="Description"
          value={desc}
          onChangeText={setDesc}
          multiline
          numberOfLines={3}
          outlineStyle={[styles.outline, dk.soft && { borderColor: '#334155' }]}
          style={[styles.input, dk.input]}
        />
        {done ? (
          <View style={[styles.successBox, dk.soft && { backgroundColor: '#052E2B' }]}>
            <Text style={[styles.successText, dk.success]}>✓ Support ticket created</Text>
          </View>
        ) : null}
        <Button
          mode="contained"
          loading={submitting}
          disabled={submitting || !subject.trim()}
          onPress={handleSubmit}
          style={styles.btn}
          contentStyle={styles.btnContent}
        >
          Submit Ticket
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
