import React, { useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { Button, Chip, Text, TextInput } from 'react-native-paper';
import { Card, ScreenShell } from '../../components/AppUI';
import { colors, radius } from '../../theme/tokens';

const BASE_URL =
  Platform.OS === 'web' ? 'http://localhost:5000/api/v1' : 'http://192.168.1.8:5000/api/v1';

const CATEGORIES = ['IT Support', 'Hardware', 'Software License', 'HR Query'];

export default function RaiseTicketScreen({ onBack }: { onBack?: () => void }) {
  const empCode = (globalThis as any).__emsEmployeeCode || 'EMP001';
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [subject, setSubject] = useState('');
  const [desc, setDesc] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  const handleSubmit = async () => {
    if (!subject.trim()) return;
    setSubmitting(true);
    try {
      const res = await fetch(`${BASE_URL}/support/tickets`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          employeeCode: empCode,
          category,
          subject: subject.trim(),
          description: desc.trim(),
        }),
      });
      if (res.ok) {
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
        <Text variant="titleSmall" style={styles.label}>
          Category
        </Text>
        <View style={styles.chipWrap}>
          {CATEGORIES.map((c) => (
            <Chip
              key={c}
              selected={category === c}
              onPress={() => setCategory(c)}
              style={[styles.chip, category === c && styles.chipActive]}
              textStyle={[styles.chipText, category === c && styles.chipTextActive]}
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
          outlineStyle={styles.outline}
          style={styles.input}
        />
        <TextInput
          mode="outlined"
          label="Description"
          value={desc}
          onChangeText={setDesc}
          multiline
          numberOfLines={3}
          outlineStyle={styles.outline}
          style={styles.input}
        />
        {done ? (
          <View style={styles.successBox}>
            <Text style={styles.successText}>✓ Support ticket created</Text>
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
